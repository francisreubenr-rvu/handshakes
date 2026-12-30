import express from 'express'
import cors from 'cors'
import { authRouter } from './routes/auth.js'
import { usersRouter } from './routes/users.js'
import { introsRouter } from './routes/intros.js'
import { miscRouter } from './routes/misc.js'

const app = express()

app.use(cors())
app.use(express.json())

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'handshakes-api' }))

app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/intros', introsRouter)
app.use('/api', miscRouter)

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }))

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 3001

// Only start listening when run directly (`node src/server.js`), not when
// imported by tests.
const isMain = import.meta.url === `file://${process.argv[1]}`
if (isMain) {
  app.listen(PORT, () => {
    console.log(`Handshakes API listening on http://localhost:${PORT}`)
  })
}

export { app as default, app }
