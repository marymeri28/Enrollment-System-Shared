import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { requestId } from 'hono/request-id'
import { secureHeaders } from 'hono/secure-headers'
import { db } from './shared/infrastructure/db'
import { handleError } from './shared/interface/errorHandler'
import { auth } from './shared/interface/auth'
import { learner } from './shared/interface/learner.routes'

export const app = new Hono()

app.use(requestId())
app.use(logger())
app.use(secureHeaders())
app.use(
  '/api/*',
  cors({
    origin: (origin) => origin,
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use('/api/*', bodyLimit({ maxSize: 100 * 1024 }))

app.route('/api/auth', auth)
app.route('/api/students', learner)

app.get('/api/health', async (c) => {
  const [row] = await db`
    SELECT COUNT(*)::int AS tables
    FROM information_schema.tables
    WHERE table_schema = 'public'
  `
  return c.json({ ok: true, database: 'connected', tables: row.tables })
})

app.notFound((c) => c.json({ message: 'Not Found' }, 404))
app.onError(handleError)
