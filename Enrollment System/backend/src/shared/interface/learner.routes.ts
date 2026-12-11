import { Hono, type Context } from 'hono'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { db } from '../../shared/infrastructure/db'
import { requireAuth, requireRole, type AuthEnv } from '../../shared/interface/auth'
import { generateRandomPassword, sendEnrollmentEmail } from '../utils/mailer'

/**
 * Learner Routes (/api/students)
 * Handles student enrollment records, DepEd BEEF lookup options, section assignments,
 * and document uploads/verification for Students, Teachers, and Grade-Scoped Admins.
 */


export const learner = new Hono<AuthEnv>()

const uploadDir = path.join(process.cwd(), 'uploads', 'docs')
const docKeys = ['form_137', 'psa', 'good_moral', 'sf9', 'photo'] as const
const imageTypes: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

// Helper: the logged-in admin's assigned grade (11 or 12), or null for all grades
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

// Helper: only the student who owns the record, or an admin for that grade
async function canManage(c: Context<AuthEnv>, id: number) {
  const user = c.get('user')
  if (user.role === 'student') return user.learnersId === id
  if (user.role !== 'admin') return false
  const scope = await getGradeScope(c)
  if (!scope) return true
  const [row] = await db`SELECT grade FROM learners WHERE id = ${id}`
  return Number(row?.grade) === scope
}


/** GET /api/students — enrollees and sections. Admin and Teachers. */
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
        SELECT s.id, s.name, s.strand, s.grade, s.capacity, COUNT(l.id)::int AS taken
        FROM sections s
        LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
        WHERE s.grade = ${gradeScope}
        GROUP BY s.id
        ORDER BY s.id ASC
      `
    : await db`
        SELECT s.id, s.name, s.strand, s.grade, s.capacity, COUNT(l.id)::int AS taken
        FROM sections s
        LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
        GROUP BY s.id
        ORDER BY s.id ASC
      `

  return c.json({ enrollees, sections })
})

/** GET /api/students/lookups — dropdown options. Any authenticated user. */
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

  return c.json({ provinces, localities, barangays, religions, motherTongues, indigenousTypes })
})

/** GET /api/students/me/section — own section and classmates. Students only. */
learner.get('/me/section', requireAuth, requireRole('student'), async (c) => {
  const learnersId = c.get('user').learnersId
  if (!learnersId) return c.json({ message: 'Student profile not found' }, 404)

  const [me] = await db`
    SELECT id, name, status, section_id FROM learners WHERE id = ${learnersId}
  `
  if (!me || !me.section_id) {
    return c.json({ section: null, classmates: [], status: me?.status ?? 'pending' })
  }

  const [section] = await db`
    SELECT s.id, s.name, s.strand, s.grade, s.capacity, t.name AS "adviserName"
    FROM sections s
    LEFT JOIN teachers t ON t.id = s.teacher_id
    WHERE s.id = ${me.section_id}
  `
  const classmates = await db`
    SELECT id, name FROM learners
    WHERE section_id = ${me.section_id} AND status = 'enrolled'
    ORDER BY name ASC
  `

  return c.json({
    section: { ...section, taken: classmates.length },
    classmates,
    status: me.status,
  })
})

/** GET /api/students/:id — full profile. Admin/Teachers (own grade), Students (own). */
learner.get('/:id', requireAuth, async (c) => {
  const id = Number(c.req.param('id'))
  const user = c.get('user')

  if (user.role === 'student' && user.learnersId !== id) {
    return c.json({ message: 'Not allowed to view the other student profiles' }, 403)
  }

  const [enrollee] = await db`
    SELECT l.id, COALESCE(l.lrn, '') AS lrn, l.name, u.email, l.strand, l.grade, l.status,
           l.section_id AS "sectionId", l.docs, l.doc_files AS "docFiles"
    FROM learners l
    LEFT JOIN users u ON u.id = l.user_id
    WHERE l.id = ${id}
  `
  if (!enrollee) return c.json({ message: 'Student not found' }, 404)

  const gradeScope = await getGradeScope(c)
  if (gradeScope && Number(enrollee.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized to view Grade ${gradeScope} students` }, 403)
  }

  const sections = await db`
    SELECT s.id, s.name, s.strand, s.grade, s.capacity, COUNT(l.id)::int AS taken
    FROM sections s
    LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
    WHERE s.grade = ${enrollee.grade}
    GROUP BY s.id
    ORDER BY s.id ASC
  `

  return c.json({ enrollee, sections })
})

/** PATCH /api/students/:id/docs — toggle document verification. Admin only. */
learner.patch('/:id/docs', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))
  const { doc, value } = z
    .object({ doc: z.enum(docKeys), value: z.boolean() })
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

/** POST /api/students/:id/upload-docs — save document photos. Owner or grade admin. */
learner.post('/:id/upload-docs', requireAuth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!(await canManage(c, id))) return c.json({ message: 'Not allowed' }, 403)

  const formData = await c.req.formData()
  const files: [string, File][] = []
  for (const key of docKeys) {
    const file = formData.get(key)
    if (!(file instanceof File) || file.size === 0) continue
    if (!imageTypes[file.type] || file.size > 5 * 1024 * 1024) {
      return c.json({ message: 'Use JPG, PNG or WEBP images under 5 MB' }, 400)
    }
    files.push([key, file])
  }

  await mkdir(uploadDir, { recursive: true })
  const urls: Record<string, string> = {}
  for (const [key, file] of files) {
    const fileName = `learner_${id}_${key}_${Date.now()}${imageTypes[file.type]}`
    await Bun.write(path.join(uploadDir, fileName), file)
    urls[key] = `/uploads/docs/${fileName}`
  }

  const [updated] = await db`
    UPDATE learners
    SET doc_files = COALESCE(doc_files, '{}'::jsonb) || ${db.json(urls)}
    WHERE id = ${id}
    RETURNING doc_files AS "docFiles"
  `

  return c.json({ docFiles: updated?.docFiles ?? {} })
})

/** GET /api/students/:id/docs/:key — view an uploaded photo. Owner or grade admin. */
learner.get('/:id/docs/:key', requireAuth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!(await canManage(c, id))) return c.json({ message: 'Not allowed' }, 403)

  const key = docKeys.find((k) => k === c.req.param('key'))
  if (!key) return c.json({ message: 'Unknown document' }, 404)

  const [row] = await db`SELECT doc_files AS "docFiles" FROM learners WHERE id = ${id}`
  const stored = row?.docFiles?.[key]
  if (!stored) return c.json({ message: 'No file uploaded' }, 404)

  const file = Bun.file(path.join(uploadDir, path.basename(stored)))
  if (!(await file.exists())) return c.json({ message: 'File not found' }, 404)
  return new Response(file)
})

/** PUT /api/students/:id/profile-entry — Step 2 demographics and address. Owner or grade admin. */
learner.put('/:id/profile-entry', requireAuth, async (c) => {
  const id = Number(c.req.param('id'))
  if (!(await canManage(c, id))) return c.json({ message: 'Not allowed' }, 403)

  const body = await c.req.json()

  await db`
    UPDATE learners
    SET lrn = COALESCE(${body.lrn || null}, lrn),
        birthdate = ${body.birthdate || null},
        sex = ${body.sex || null},
        place_of_birth = ${body.placeOfBirth || null},
        religion_name = ${body.religion || null},
        mother_tongue_name = ${body.motherTongue || null},
        is_pwd = ${Boolean(body.isPwd)},
        pwd_details = ${body.isPwd ? body.pwdDetails || null : null},
        is_indigenous = ${Boolean(body.isIndigenous)},
        indigenous_type_name = ${body.isIndigenous ? body.indigenousType || null : null},
        is_4ps_beneficiary = ${Boolean(body.is4Ps)},
        four_ps_household_id = ${body.is4Ps ? body.fourPsId || null : null}
    WHERE id = ${id}
  `

  if (body.barangay || body.street) {
    const [brgy] = await db`
      SELECT b.id AS "barangayId", l.id AS "localityId", l.province_id AS "provinceId"
      FROM barangays b
      JOIN localities l ON l.id = b.locality_id
      WHERE LOWER(b.name) = LOWER(${body.barangay || ''})
      LIMIT 1
    `

    await db`
      INSERT INTO student_addresses (
        student_id, address_type, street_house_no, barangay_id, locality_id, province_id
      )
      VALUES (
        ${id}, 'Current', ${body.street || null},
        ${brgy?.barangayId ?? null}, ${brgy?.localityId ?? null}, ${brgy?.provinceId ?? null}
      )
      ON CONFLICT (student_id, address_type)
      DO UPDATE SET
        street_house_no = EXCLUDED.street_house_no,
        barangay_id = EXCLUDED.barangay_id,
        locality_id = EXCLUDED.locality_id,
        province_id = EXCLUDED.province_id
    `
  }

  return c.json({ ok: true })
})

/** POST /api/students/:id/approve-form — Approval #1: email the form link. Admin only. */
learner.post('/:id/approve-form', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))

  const [existing] = await db`SELECT grade FROM learners WHERE id = ${id}`
  if (!existing) return c.json({ message: 'Student not found' }, 404)

  const gradeScope = await getGradeScope(c)
  if (gradeScope && Number(existing.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized for Grade ${gradeScope} learners` }, 403)
  }

  const token = crypto.randomUUID().replace(/-/g, '')

  const [updated] = await db`
    UPDATE learners l
    SET status = 'for_enrollment', enrollment_token = ${token}
    FROM users u
    WHERE l.id = ${id} AND l.user_id = u.id AND l.status = 'pending'
    RETURNING l.id, l.name, l.grade, l.strand, l.status, u.email
  `
  if (!updated) return c.json({ message: 'Applicant already processed or has no account' }, 400)

  const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173'
  const formLink = `${frontendUrl}/enrollment-form?token=${token}`

  let emailSent = true
  try {
    await sendEnrollmentEmail(
      updated.email,
      'MCCNHS Pre-Registration Approved — Complete Your Enrollment Form',
      `
        <p>Good day <strong>${updated.name}</strong>,</p>
        <p>Your Grade ${updated.grade} (${updated.strand}) pre-registration has been approved.</p>
        <p>Please complete your official enrollment form here:</p>
        <p><a href="${formLink}">${formLink}</a></p>
      `
    )
  } catch (err) {
    console.error('Approval email failed:', err)
    emailSent = false
  }

  return c.json({ enrollee: updated, formLink, emailSent })
})

/** POST /api/students/enrollment-form/:token — public, uses the emailed token. */
learner.post('/enrollment-form/:token', async (c) => {
  const token = c.req.param('token')
  const body = await c.req.json()

  const [student] = await db`
    UPDATE learners
    SET lrn = COALESCE(${body.lrn || null}, lrn),
        birthdate = ${body.birthdate || null},
        sex = ${body.sex || null},
        place_of_birth = ${body.placeOfBirth || null},
        religion_name = ${body.religion || null},
        mother_tongue_name = ${body.motherTongue || null},
        status = 'submitted',
        enrollment_token = NULL
    WHERE enrollment_token = ${token} AND status = 'for_enrollment'
    RETURNING id
  `
  if (!student) return c.json({ message: 'Invalid or expired enrollment link' }, 404)

  return c.json({
    message: 'Enrollment form submitted! Please wait for your portal password via email once verified.',
    status: 'submitted',
  })
})

/** POST /api/students/:id/assign — Approval #2: section, password, email. Admin only. */
learner.post('/:id/assign', requireAuth, requireRole('admin'), async (c) => {
  const id = Number(c.req.param('id'))
  const { sectionId } = z.object({ sectionId: z.number().int() }).parse(await c.req.json())

  const [enrollee] = await db`
    SELECT l.*, u.email
    FROM learners l
    JOIN users u ON u.id = l.user_id
    WHERE l.id = ${id}
  `
  const [section] = await db`
    SELECT s.*, COUNT(l.id)::int AS taken
    FROM sections s
    LEFT JOIN learners l ON l.section_id = s.id AND l.status = 'enrolled'
    WHERE s.id = ${sectionId}
    GROUP BY s.id
  `
  if (!enrollee || !section) return c.json({ message: 'Student or section not found' }, 404)

  const gradeScope = await getGradeScope(c)
  if (gradeScope && Number(enrollee.grade) !== gradeScope) {
    return c.json({ message: `You are only authorized for Grade ${gradeScope} learners` }, 403)
  }
  if (enrollee.status !== 'submitted') {
    return c.json({ message: 'Student has not submitted the form or is already processed' }, 400)
  }
  if (section.strand !== enrollee.strand || section.grade !== enrollee.grade) {
    return c.json({ message: 'Section does not match student grade and strand' }, 400)
  }
  if (section.taken >= section.capacity) {
    return c.json({ message: `${section.name} is full` }, 400)
  }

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