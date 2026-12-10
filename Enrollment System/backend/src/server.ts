import { app } from './app'

const port = Number(process.env.PORT ?? 3000)

console.log(`API is running on http://0.0.0:${port}`)

export default {
  port,
  hostname: '0.0.0.0',
  fetch: app.fetch,
}
