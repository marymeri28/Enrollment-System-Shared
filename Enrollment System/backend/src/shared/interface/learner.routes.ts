import { Hono, type Context } from 'hono'
import { z } from 'zod'
import { db } from '../../shared/infrastructure/db'
import { requireAuth, requireRole, type AuthEnv } from '../../shared/interface/auth'
import { generateRandomPassword, sendEnrollmentEmail } from '../utils/mailer'

/**
 * Learner Routes (/api/students)
 * Handles student enrollment records, DepEd BEEF lookup options, section assignments,
 * and document verification for Students, Teachers, and Grade-Scoped Admins.
 */


export const learner = new Hono<AuthEnv>()

// Helper: Reads the logged-in user's assigned grade (11 or 12) directly from PostgreSQL
// Helper: Reads the logged-in admin's assigned grade (11 or 12) from the separate admins table
async function getGradeScope(c: Context<AuthEnv>): Promise<number | null> {
  const user = c.get('user')
  if (user.role !== 'admin') return null
  if (user.assignedGrade) return Number(user.assignedGrade)


  const [admin] = await db`
    SELECT assigned_grade AS "assignedGrade"
    FROM admins
    WHERE user_id = ${user.id}
  `
  return admin?.assignedGrade ? Number(admin.assignedGrade) : null
}


/**
 * GET /api/students
 * Purpose: Fetches student enrollment records and sections, automatically filtered
 *          by the logged-in admin/teacher's assigned grade (11 or 12) if set.
 * Access: Admin and Teachers only.
 */


learner.get('/', requireAuth, requireRole('admin', 'teacher'), async (c) => {
  const gradeScope = await getGradeScope(c)

  const enrollees = gradeScope
    ? await db`
        SELECT id, COALESCE(lrn, '') AS lrn, name, strand, grade, status,
               section_id AS "sectionId", docs
        FROM learners
        WHERE grade = ${gradeScope}
        ORDER BY id DESC
      `
    : await db`
        SELECT id, COALESCE(lrn, '') AS lrn, name, strand, grade, status,
               section_id AS "sectionId", docs
        FROM learners
        ORDER BY id DESC
      `

  const sections = gradeScope
    ? await db`
        SELECT s.id, s.name, s.strand, s.grade, s.capacity,
               COUNT(l.id)::int AS taken
        FROM sections s
        LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
        WHERE s.grade = ${gradeScope}
        GROUP BY s.id
        ORDER BY s.id ASC
      `
    : await db`
        SELECT s.id, s.name, s.strand, s.grade, s.capacity,
               COUNT(l.id)::int AS taken
        FROM sections s
        LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
        GROUP BY s.id
        ORDER BY s.id ASC
      `

  return c.json({ enrollees, sections })
})

/**
 * GET /api/students/lookups
 * Purpose: Loads dropdown options for Philippine addresses and DepEd BEEF fields.
 * Access: Any authenticated user.
 */
learner.get('/lookups', requireAuth, async (c) => {
  const [provinces, localities, barangays, religions, motherTongues, indigenousTypes] =
    await Promise.all([
      db`SELECT id, name FROM provinces ORDER BY name ASC`,
      db`SELECT id, province_id AS "provinceId", name FROM localities ORDER BY name ASC`,
      db`SELECT id, locality_id AS "localityId", name FROM barangays ORDER BY name ASC`,
      db`SELECT id, name FROM religions ORDER BY name ASC`,
      db`SELECT id, name FROM mother_tongues ORDER BY name ASC`,
      db`SELECT id, name FROM indigenous_types ORDER BY name ASC`,
    ])

  return c.json({
    provinces,
    localities,
    barangays,
    religions,
    motherTongues,
    indigenousTypes,
  })
})

/**
 * GET /api/students/me/section
 * Purpose: Returns the logged-in student's assigned class section and classmates.
 * Access: Students only.
 */
learner.get('/me/section', requireAuth, requireRole('student'), async (c) => {
  const learnersId = c.get('user').learnersId
  if (!learnersId) {
    return c.json({ message: 'Student profile not found' }, 404)
  }

  const [me] = await db`
    SELECT id, name, status, section_id
    FROM learners
    WHERE id = ${learnersId}
  `

  if (!me || !me.section_id) {
    return c.json({ section: null, classmates: [], status: me?.status ?? 'pending' })
  }

  const [section] = await db`
    SELECT s.id, s.name, s.strand, s.grade, s.capacity,
           t.name AS "adviserName"
    FROM sections s
    LEFT JOIN teachers t ON t.id = s.teacher_id
    WHERE s.id = ${me.section_id}
  `

  const classmates = await db`
    SELECT id, name
    FROM learners
    WHERE section_id = ${me.section_id} AND status = 'enrolled'
    ORDER BY name ASC
  `

  return c.json({
    section: { ...section, taken: classmates.length },
    classmates,
    status: me.status,
  })
})

/**
 * GET /api/students/:id
 * Purpose: Retrieves a single student's full profile (including email) and matching sections.
 * Access: Admin/Teachers (restricted to their assigned grade); Students (own profile only).
 */
learner.get('/:id', requireAuth, async (c) => {
  const id = Number(c.req.param('id'))
  const user = c.get('user')

  if (user.role === 'student' && user.learnersId !== id) {
    return c.json({ message: 'Not allowed to view the other student profiles' }, 403)
  }

  const [enrollee] = await db`
    SELECT l.id,
           COALESCE(l.lrn, '') AS lrn,
           l.name,
           u.email,
           l.strand,
           l.grade,
           l.status,
           l.section_id AS "sectionId",
           l.docs
    FROM learners l
    LEFT JOIN users u ON u.id = l.user_id
    WHERE l.id = ${id}
  `

  if (!enrollee) {
    return c.json({ message: 'Student not found' }, 404)
  }

  const gradeScope = await getGradeScope(c)
  if (gradeScope && Number(enrollee.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized to view Grade ${gradeScope} students` }, 403)
  }

  const sections = await db`
    SELECT s.id, s.name, s.strand, s.grade, s.capacity,
           COUNT(l.id)::int AS taken
    FROM sections s
    LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
    WHERE s.grade = ${enrollee.grade}
    GROUP BY s.id
    ORDER BY s.id ASC
  `

  return c.json({ enrollee, sections })
})

/**
 * PATCH /api/students/:id/docs
 * Purpose: Toggles verification status of physical DepEd enrollment documents.
 * Access: Admin (Registrar) only (restricted to their assigned grade).
 */
learner.patch('/:id/docs', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))
  const { doc, value } = z
    .object({
      doc: z.enum(['form_137', 'psa', 'good_moral']),
      value: z.boolean(),
    })
    .parse(await c.req.json())

  const [existing] = await db`SELECT grade FROM learners WHERE id = ${id}`
  if (!existing) return c.json({ message: 'Student not found' }, 404)

  const gradeScope = await getGradeScope(c)
  if (gradeScope && Number(existing.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized for Grade ${gradeScope} learners` }, 403)
  }

  const [updated] = await db`
    UPDATE learners
    SET docs = jsonb_set(docs, ARRAY[${doc}], to_jsonb(${value}::boolean))
    WHERE id = ${id}
    RETURNING id, COALESCE(lrn, '') AS lrn, name, strand, grade, status,
              section_id AS "sectionId", docs
  `

  return c.json({ enrollee: updated })
})

/**
 * POST /api/students/:id/approve-form
 * Purpose: Approval #1. Approves pre-registration and emails the enrollment form link.
 * Access: Admin only (restricted to their assigned grade).
 */

learner.post('/:id/approve-form', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))

  const [existing] = await db `
    SELECT grade FROM learners WHERE id = ${id}
  `

  if(!existing) return c.json({ message: 'Student not found'}, 404)

  const gradeScope = await getGradeScope(c)
  if(gradeScope && Number(existing.grade) !== gradeScope) {
    return c.json({ message: 'You are only authorized for Grade ${gradeScope} learners'}, 403)
  } 

  const token =  crypto.randomUUID().replace(/-/g, '')

  const [updated] = await db `
    UPDATE learners 1 
    SET status = 'for_enrollment', enrollment_token = ${token}
    FROM users u 
    WHERE l.id = ${id} AND l.user_id = u.id AND l.status = 'pending'
    RETURNING l.id, l.name, l.grade, l.strand, l.status, u.email
  `

  if(!updated)
    return c.json({ message: 'Applicant already processed or has no account'}, 400)

  const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173'
  const formLink = `${frontendUrl}/enrollment-form?token=${token}
  }`

  let emailSent = true 
    try {
      await sendEnrollmentEmail(
        updated.email,
        'MCCNHS Pre-Registration Approved - Complete Your Enrollment Form', 
        `
        <p> Good day <strong>${updated.name}</strong>,<p>
        <p>Your grade ${updated.grade} (${updated.strand}) pre-registration has been approved.<p>
        <p>Please complete your official enrollment form here:</p>
        <p><a href="${formLink}">${formLink}</a></p>
        `
      )
    } catch (err) {
      console.error('Approval email failed', err)
      emailSent = false
    }

    return c.json({ enrollee: updated, formLink, emailSent})
})

/**
 * POST /api/students/enrollment-form/:token
 * Purpose: Student submits the official enrollment form.
 * Access: Public, using the emailed token.
 */

learner.post('/enrollment-form/:token', async(c) => {
  
  const token = c.req.param('token') 
  const body = await c.req.json()

  const [student] = await db `
    UPDATE learners
    SET lrn = COALESCE(${body.lrn || null}, lrn),
    birthdate = ${body.birthdate || null},
    sex = ${body.sex || null}, 
    place_of_birth = ${body.placeOfBirth || null},
    religion_name = ${body.religion || null},
    mother_tongue_name = ${body.motherTongue || null}
    status = 'submitted'
    enrollment_token = NULL 
    WHEN enrollment_token = ${token} AND status = 'for_enrollment'
    RETURNING id
  `

  if(!student) return c.json({ message: 'Invalid enrollment link'}, 404)

    return c.json({ 
      message: 'Enrollment form submitted, please wait for your portal password via email once verified.', 
      status: 'submitted'
    })
}) 

/**
 * POST /api/students/:id/assign
 * Purpose: Approval #2. Assigns a section, generates a password and emails the student.
 * Access: Admin only (restricted to their assigned grade).
 */

learner.post('/:id/assign', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))
  const {sectionId} = z.object({ sectionId: z.number().int() }).parse(await c.req.json()) 
  
  const [enrollee] = await db `
    SELECT 1.*, u.email
    FROM learners 1 
    JOIN users u ON u.id = 1.user.id
    WHERE l.id = ${id}
  `

  const [section] = await db `
    SELECT s.*, COUNT(l.id)::int AS taken
    FROM sections s
    LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
    WHERE s.id = ${sectionId}
    GROUP BY s.id
  `

  if(!enrollee || !section) return c.json({ message: 'Student or section not found'}, 404)

  const gradeScope = await getGradeScope(c)
  if(gradeScope && Number(enrollee.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized for Grade ${gradeScope} learners` }, 403)
  }

  if(enrollee.status !== 'submitted') {
    return c.json({ message: 'Student has not submitted the form or is already processed' }, 400)
  }
  if(section.strand !== enrollee.strand) {
    return c.json({ message: 'Section does not match student grade and strand'}, 400)
  }
  if(section.taken >= section.capacity)
    return c.json({ message: `${section.name} is full`}, 400)

  const randomPassword = generateRandomPassword(8)
  const passwordHash = await Bun.password.hash(randomPassword)

  const [updated] = await db.begin(async (tx) => {
    await tx`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${enrollee.user_id}`
    return await tx`
      UPDATE learners
      SET status = 'enrolled', section_id = ${sectionId}
      WHERE id = ${id}
      RETURNING id, COALESCE(lrn, '') AS lrn, name, strand, grade, status,
      section_id AS "sectionId", docs
    `
  })

  let emailSent = true
  try {
    await sendEnrollmentEmail(
      enrollee.email,
      'MCCNHS Enrollment Confirmed — Your Student Portal Account',
      `
        <p>Congratulations <strong>${enrollee.name}</strong>!</p>
        <p>You are officially enrolled in <strong>Grade ${enrollee.grade} ${enrollee.strand} — Section ${section.name}</strong>.</p>
        <p>You may now log in to view your profile and section:</p>
        <ul>
          <li><strong>Email:</strong> ${enrollee.email}</li>
          <li><strong>Password:</strong> <code>${randomPassword}</code></li>
        </ul>
      `
    )
  } catch (err) {
    console.error('Enrollment email failed:', err)
    emailSent = false
  }

  return c.json({ enrollee: updated, generatedPassword: randomPassword, emailSent })
})

