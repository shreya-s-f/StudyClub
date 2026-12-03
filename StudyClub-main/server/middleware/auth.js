import jwt from 'jsonwebtoken'
import { db } from '../config/db.js'
import { sanitizeUser } from '../utils/sanitize.js'
import { recordAuditLog } from '../services/auditService.js'

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (process.env.VERCEL) {
    return `studyclub_${process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || 'serverless_key'}`
  }
  throw new Error('JWT_SECRET environment variable is not configured.')
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      email: user.email
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  )
}

/**
 * Verifies JWT, loads fresh user record from DB, and blocks suspended accounts.
 */
export function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' })
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret())
    let userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.sub)

    // On Vercel serverless, /tmp/studyclub.db is ephemeral across cold starts.
    // Restore verified student accounts from the signed JWT so active sessions don't break.
    if (!userRow && process.env.VERCEL && decoded.sub && decoded.role === 'student') {
      const now = new Date().toISOString()
      const safeUsername = String(decoded.username || `user_${Date.now()}`).toLowerCase()
      const safeName = String(decoded.name || safeUsername)
      const safeEmail = String(decoded.email || `${safeUsername}@studyclub.local`).toLowerCase()
      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(safeName)}`
      try {
        db.prepare(`
          INSERT OR IGNORE INTO users (
            id, name, username, email, password_hash, role, is_primary_admin,
            major, department, avatar, bio, streak, total_hours, pomodoros,
            level, xp, status, last_login_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, 'restored-session', 'student', 0, 'Computer Science & AI', 'Academic', ?, 'Student member on StudyClub.', 1, 0, 0, 1, 150, 'active', ?, ?, ?)
        `).run(decoded.sub, safeName, safeUsername, safeEmail, avatar, now, now, now)
        userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.sub)
      } catch {
        // ignore restore collision
      }
    }

    if (!userRow) {
      return res.status(401).json({ error: 'Invalid session. User account no longer exists.' })
    }

    if (userRow.status === 'suspended') {
      return res.status(403).json({
        error: 'Your account has been suspended by a platform administrator.'
      })
    }

    req.user = sanitizeUser(userRow)
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' })
  }
}

/**
 * Enforces admin role from the database record (never trusts client-supplied role).
 */
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' })
  }

  if (req.user.role !== 'admin') {
    recordAuditLog({
      action: 'Unauthorized Admin Access',
      performedBy: req.user.username,
      performedById: req.user.id,
      targetResource: req.originalUrl,
      status: 'failed',
      description: `Student @${req.user.username} attempted to access protected admin endpoint ${req.method} ${req.originalUrl}.`
    })
    return res.status(403).json({
      error: 'Forbidden: Administrator privileges are required for this action.'
    })
  }

  next()
}
