import { SQL } from 'bun'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in .env')
}

export const db = new SQL(process.env.DATABASE_URL)
  