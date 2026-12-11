import { Hono } from 'hono'
import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { sign, verify } from 'hono/jwt'
import { z } from 'zod'
import { db } from '../infrastructure/db'
import { generateVerificationPin, sendVerificationPinEmail } from '../utils/mailer'

/**
 * Authentication & Authorization Module (/api/auth)
 * Purpose: Manages public account registration (Students & Teachers), email PIN verification,
 *          login, HS256 JWT issuance, and route-level role authorization middleware.
 */

export const auth = new Hono()

// Defines the structure and allowed values stored inside each signed JWT payload
const tokenSchema = z.object({
  id: z.number(),
  role: z.enum(['student', 'admin', 'teacher']),
  learnersId: z.number().nullable(),
  assignedGrade: z.union([z.literal(11), z.literal(12)]).nullable().optional(),
})

export type AuthUser = z.infer<typeof tokenSchema>
export type Role = AuthUser['role']
export type AuthEnv = { Variables: { user: AuthUser } }

// Verify that a strong 32+ character JWT secret is present in backend/.env before starting
const secret = process.env.JWT_SECRET
if (!secret || secret.length < 32) {
  throw new Error('set JWT_SECRET in the backend/.env (at least 32 characters)')
}

// Validation schema for self-registration (Admin accounts are seeded separately)
const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  firstName: z.string().optional(),
  middleName: z.string().nullable().optional(),
  lastName: z.string().optional(),
  suffix: z.string().nullable().optional(),
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  role: z.enum(['student', 'teacher']).optional().default('student'),
  lrn: z.string().regex(/^\d{12}$/, 'LRN must be exactly 12 digits').optional(),
  grade: z.union([z.literal(11), z.literal(12)]).optional().default(11),
  strand: z.enum(['BE', 'ASSH', 'TECHPRO', 'STEM']).optional().default('STEM'),
  schoolYear: z.string().optional().default('2026-2027'),
  learnerStatus: z.string().optional().default('new'),
  contact: z.string().optional(),
  mothersName: z.string().optional(),
  fathersName: z.string().optional(),
  legalGuardian: z.string().optional(),
  teacherType: z.enum(['Homeroom', 'Subject']).optional().default('Homeroom'),
  teacherRegCode: z.string().optional(),
})

/**
 * POST /api/auth/send-pin
 * Purpose: Sends a 6-digit PIN (10-minute expiry) to the applicant's email.
 * Access: Public. One PIN per email per minute.
 */


auth.post('/send-pin', async (c) => {
  const parsed = z.object({ email: z.string().email() }).safeParse(await c.req.json())
  if (!parsed.success) return c.json({ message: 'Valid email is required' }, 400)
  const email = parsed.data.email.trim().toLowerCase()

  const [existing] = await db`SELECT id FROM users WHERE email = ${email}`
  if (existing) return c.json({ message: 'This email is already registered' }, 409)

  const pin = generateVerificationPin()
  const [saved] = await db`
    INSERT INTO email_verifications (email, pin_code, expires_at)
    VALUES (${email}, ${pin}, NOW() + INTERVAL '10 minutes')
    ON CONFLICT (email)
    DO UPDATE SET pin_code = EXCLUDED.pin_code, expires_at = EXCLUDED.expires_at,
    verified = FALSE, attempts = 0
    WHERE email_verifications.verified
    OR email_verifications.expires_at < NOW() + INTERVAL '9 minutes'
    RETURNING email
  `
  if (!saved) return c.json({ message: 'Please wait a minute before requesting another PIN' }, 429)

  try {
  await sendVerificationPinEmail(email, pin)
} catch (err) {
  console.error('PIN email failed:', err)
  if (process.env.DEV_SHOW_PIN !== 'true') {
    return c.json({ message: 'Could not send the PIN e-mail' }, 500)
  }
  console.log(`\n>>> PIN for ${email}: ${pin}\n`)
}

  return c.json({ message: 'Verification PIN sent to your email.' })
})


/**
 * POST /api/auth/verify-pin
 * Purpose: Verifies the 6-digit PIN (maximum 5 attempts).
 * Access: Public.
 */


auth.post('/verify-pin', async (c) => {
  const parsed = z
    .object({ email: z.string().email(), pin: z.string().regex(/^\d{6}$/) })
    .safeParse(await c.req.json())
  if (!parsed.success) return c.json({ message: 'Enter a valid email and 6-digit PIN' }, 400)
  const email = parsed.data.email.trim().toLowerCase()
  const { pin } = parsed.data

  const [row] = await db`
    SELECT pin_code, attempts, expires_at > NOW() AS active
    FROM email_verifications WHERE email = ${email}
  `
  console.log('PIN check:', { typed: pin, saved: row?.pin_code, attempts: row?.attempts, active: row?.active })

  if (!row) return c.json({ message: 'No PIN was requested for this e-mail' }, 400)
  if (!row.active) return c.json({ message: 'This PIN has expired' }, 400)

  // Count the attempt in the same statement that checks the limit
  const [counted] = await db`
    UPDATE email_verifications SET attempts = attempts + 1
    WHERE email = ${email} AND attempts < 5
    RETURNING email
  `
  if (!counted) return c.json({ message: 'Too many tries. Click Resend' }, 400)

  if (String(row.pin_code).trim() !== pin) {
    return c.json({ message: 'Wrong PIN. Check the newest MCCNHS e-mail' }, 400)
  }

  await db`
    UPDATE email_verifications
    SET verified = TRUE, expires_at = NOW() + INTERVAL '2 hours'
    WHERE email = ${email}
  `
  return c.json({ verified: true, message: 'Email verified successfully!' })
})

/**
 * POST /api/auth/register
 * Purpose: Registers a Student or Teacher in one transaction and issues an 8-hour JWT.
 * Access: Public. Students must verify their email first.
 */
auth.post('/register', async (c) => {
  const body = await c.req.json()
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    return c.json({ message: parsed.error.issues[0]?.message ?? 'Invalid input' }, 400)
  }

  const { name, email, password, role, lrn, grade, strand, teacherRegCode } = parsed.data

  // Require the school's Faculty Registration Code for Teacher accounts (no public fallback)
  if (role === 'teacher') {
    const expectedCode = process.env.TEACHER_REG_CODE
    if (!expectedCode || teacherRegCode !== expectedCode) {
      return c.json({ message: 'Invalid Faculty Registration Code' }, 403)
    }
  }

  if (role === 'teacher' && !password) {
    return c.json({ message: 'Password is required' }, 400)
  }

  const [existing] = await db`SELECT id FROM users WHERE email = ${email}`
  if (existing) return c.json({ message: 'Email is already registered' }, 409)

  if (role === 'student' && lrn) {
    const [existingLrn] = await db`SELECT id FROM learners WHERE lrn = ${lrn}`
    if (existingLrn) return c.json({ message: 'This 12-digit LRN is already registered' }, 409)
  }

  if (role === 'student') {
    const [check] = await db`
      SELECT 1 FROM email_verifications
      WHERE email = ${email} AND verified AND expires_at > NOW()
    `
    if (!check) return c.json({ message: 'Please verify your email first' }, 403)
  }

  // Students get an unguessable placeholder until /assign emails their real password
  const passwordHash = await Bun.password.hash(password ?? crypto.randomUUID())

  const { user, learnersId, teacherCode } = await db.begin(async (tx) => {
    const [createdUser] = await tx`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (${name}, ${email}, ${passwordHash}, ${role})
      RETURNING id, name, email, role
    `

    let lId: number | null = null
    const tCode: string | null = null

    if (role === 'student') {
      const [learner] = await tx`
        INSERT INTO learners (
          user_id, lrn, name, first_name, middle_name, last_name, suffix,
          grade, strand, school_year, learner_status, contact_number, status
        )
        VALUES (
          ${createdUser.id}, ${lrn ?? null}, ${createdUser.name},
          ${parsed.data.firstName ?? null}, ${parsed.data.middleName ?? null},
          ${parsed.data.lastName ?? null}, ${parsed.data.suffix ?? null},
          ${grade}, ${strand}, ${parsed.data.schoolYear}, ${parsed.data.learnerStatus},
          ${parsed.data.contact ?? null}, 'pending'
        )
        RETURNING id
      `
      lId = learner.id

      const guardianEntries = [
        { type: 'Mother', full: parsed.data.mothersName },
        { type: 'Father', full: parsed.data.fathersName },
        { type: 'Guardian', full: parsed.data.legalGuardian },
      ]

      for (const g of guardianEntries) {
        if (!g.full?.trim()) continue
        await tx`
          INSERT INTO guardians (student_id, guardian_type, last_name, first_name)
          VALUES (${lId}, ${g.type}, '', ${g.full.trim()})
          ON CONFLICT (student_id, guardian_type)
          DO UPDATE SET first_name = EXCLUDED.first_name
        `
      }
    }

    return { user: createdUser, learnersId: lId, teacherCode: tCode }
  })

  const token = await sign(
    {
      id: user.id,
      role: user.role,
      learnersId,
      assignedGrade: null,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
    },
    secret,
    'HS256'
  )

  return c.json(
    {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        learnersId,
        teacherCode,
        assignedGrade: null,
      },
    },
    201
  )
})

/**
 * POST /api/auth/login
 * Purpose: Verifies credentials, loads role-specific data and returns an 8-hour JWT.
 * Access: Public.
 */

auth.post('/login', async (c) => {
  const { email, password } = await c.req.json()

  const [user] = await db`
    SELECT id, name, email, password_hash, role
    FROM users
    WHERE email = ${email}
  `
  if (!user) return c.json({ message: 'Invalid email or password' }, 401)

  const valid = await Bun.password.verify(password, user.password_hash)
  if (!valid) return c.json({ message: 'Invalid email or password' }, 401)

  let learnersId: number | null = null
  let teacherCode: string | null = null
  let adminCode: string | null = null
  let assignedGrade: 11 | 12 | null = null

  if (user.role === 'student') {
    const [learner] = await db`SELECT id FROM learners WHERE user_id = ${user.id}`
    if (learner) learnersId = learner.id
  } else if (user.role === 'teacher') {
    const [teacher] = await db`SELECT teacher_code FROM teachers WHERE user_id = ${user.id}`
    if (teacher) teacherCode = teacher.teacher_code
  } else if (user.role === 'admin') {
    const [admin] = await db`
      SELECT admin_code, assigned_grade
      FROM admins
      WHERE user_id = ${user.id}
    `
    if (admin) {
      adminCode = admin.admin_code
      assignedGrade = admin.assigned_grade ?? null
    }
  }

  const token = await sign(
    {
      id: user.id,
      role: user.role,
      learnersId,
      assignedGrade,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
    },
    secret,
    'HS256'
  )

  return c.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      learnersId,
      teacherCode,
      adminCode,
      assignedGrade,
    },
  })
})

/**
 * Middleware: requireAuth
 * Purpose: Validates the `Authorization: Bearer <token>` header and sets `c.get('user')`.
 */
export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const token = c.req.header('Authorization')?.replace(/^Bearer /, '')
  if (!token) throw new HTTPException(401, { message: 'Please log in!' })

  try {
    const payload = await verify(token, secret, 'HS256')
    c.set('user', tokenSchema.parse(payload))
  } catch {
    throw new HTTPException(401, { message: 'Please log in' })
  }
  await next()
})

/**
 * Middleware Factory: requireRole(...roles)
 * Purpose: Restricts route access to specific user roles (403 otherwise).
 */
export const requireRole = (...roles: Role[]) =>
  createMiddleware<AuthEnv>(async (c, next) => {
    if (!roles.includes(c.get('user').role)) {
      throw new HTTPException(403, { message: 'Not allowed' })
    }
    await next()
  })