import path from 'node:path'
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
app.use(
  secureHeaders({
    crossOriginResourcePolicy: 'cross-origin',
  })
)

// Serve uploaded student documents safely using Bun.file() (replaces deprecated serveStatic)
app.get('/uploads/*', async (c) => {
  const uploadsRoot = path.resolve(process.cwd(), 'uploads')
  const relativePath = c.req.path.replace(/^\/uploads\//, '')
  const filePath = path.resolve(uploadsRoot, relativePath)

  // Block directory traversal (e.g. /uploads/../.env)
  if (!filePath.startsWith(uploadsRoot + path.sep)) {
    return c.json({ message: 'Forbidden' }, 403)
  }

  const file = Bun.file(filePath)
  if (!(await file.exists())) {
    return c.json({ message: 'File not found' }, 404)
  }

  return new Response(file)
})

app.use(
  '/api/*',
  cors({
    origin: (origin) => origin,
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

// Allow up to 15 MB for student document image uploads, 100 KB for standard JSON requests
app.use('/api/students/*/upload-docs', bodyLimit({ maxSize: 15 * 1024 * 1024 }))
app.use('/api/*', async (c, next) => {
  if (c.req.path.endsWith('/upload-docs')) return next()
  return bodyLimit({ maxSize: 100 * 1024 })(c, next)
})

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
