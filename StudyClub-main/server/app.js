import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initDatabase } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import platformRoutes from './routes/platformRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

// Initialize SQLite schema & seed data
initDatabase()

const app = express()

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true)
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true
  })
)

app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'StudyClub Backend API',
    timestamp: new Date().toISOString()
  })
})

app.use('/api/auth', authRoutes)
app.use('/api', platformRoutes)
app.use('/api/admin', adminRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({
    error: `API route not found: ${req.method} ${req.originalUrl}`
  })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err)
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  })
})

export default app
