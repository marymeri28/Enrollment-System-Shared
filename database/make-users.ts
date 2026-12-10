import { db } from '../Enrollment System/backend/src/shared/infrastructure/db'

const hash = await Bun.password.hash('admin123')

const [user] = await db`
  INSERT INTO users (name, email, password_hash, role)
  VALUES ('Registrar Admin', 'admin@school.edu.ph', ${hash}, 'admin')
  ON CONFLICT (email) DO UPDATE SET password_hash = ${hash}
  RETURNING id, email, role
`

console.log('User saved in PostgreSQL:', user)
process.exit(0)

