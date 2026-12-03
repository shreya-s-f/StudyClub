import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { db } from '../config/db.js'
import { sanitizeUser } from '../utils/sanitize.js'
import { signToken } from '../middleware/auth.js'
import { recordAuditLog } from '../services/auditService.js'
import { recordDailyActivity } from '../services/activityService.js'

export function hasRegisteredUsers(req, res) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM users').get()
  res.json({ hasUsers: row.cnt > 0, count: row.cnt })
}

export function checkUsernameAvailability(req, res) {
  const candidate = String(req.query.username || '').trim().toLowerCase().replace(/^@/, '')
  if (!candidate) {
    return res.json({ available: false, message: 'Username cannot be blank' })
  }
  if (candidate.length < 3) {
    return res.json({ available: false, message: 'Username must be at least 3 characters' })
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(candidate)) {
    return res.json({
      available: false,
      message: 'Username can only contain letters, numbers, hyphens, and underscores'
    })
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(candidate)
  if (existing) {
    return res.json({ available: false, message: `Username "@${candidate}" is already taken` })
  }
  return res.json({ available: true, message: `Username "@${candidate}" is available!` })
}

export function signup(req, res) {
  const { name, username, email, password, major, role = 'student', adminPasscode, department } = req.body || {}

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Please enter your full name.' })
  }
  if (!email || !String(email).trim()) {
    return res.status(400).json({ error: 'Please enter your email address.' })
  }
  if (!password || String(password).trim().length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long for security.' })
  }

  const cleanEmail = String(email).trim().toLowerCase()
  const rawUsername = String(username || name.replace(/\s+/g, '_'))
    .trim()
    .toLowerCase()
    .replace(/^@/, '')

  if (rawUsername.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters long.' })
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(rawUsername)) {
    return res.status(400).json({ error: 'Username can only contain alphanumeric characters, underscores, and dashes.' })
  }

  const existingEmail = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail)
  if (existingEmail) {
    return res.status(409).json({ error: `An account with email "${cleanEmail}" already exists! Please sign in.` })
  }

  const existingUsername = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(rawUsername)
  if (existingUsername) {
    return res.status(409).json({ error: `The username "@${rawUsername}" is already taken! Please choose a unique username.` })
  }

  const wantsAdmin = role === 'admin'
  if (wantsAdmin) {
    recordAuditLog({
      action: 'Blocked Admin Signup',
      performedBy: rawUsername,
      targetUser: rawUsername,
      targetResource: 'auth:signup',
      status: 'failed',
      description: `Blocked public administrator signup attempt for @${rawUsername}.`
    })
    return res.status(403).json({
      error: 'Public administrator signup is disabled. Please sign in with your administrator credentials.'
    })
  }

  const now = new Date().toISOString()
  const id = `usr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const passwordHash = bcrypt.hashSync(String(password).trim(), 10)
  const finalRole = wantsAdmin ? 'admin' : 'student'
  const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(wantsAdmin ? rawUsername : name.trim())}`
  const bio = wantsAdmin
    ? `Platform Administrator (@${rawUsername}) with moderation privileges.`
    : `Student majoring in ${major || 'Computer Science'}.`

  db.prepare(`
    INSERT INTO users (
      id, name, username, email, password_hash, role, is_primary_admin,
      major, department, avatar, bio, streak, total_hours, pomodoros,
      level, xp, status, last_login_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 1, 0, 0, ?, ?, 'active', ?, ?, ?)
  `).run(
    id,
    String(name).trim(),
    rawUsername,
    cleanEmail,
    passwordHash,
    finalRole,
    major || (wantsAdmin ? 'Platform Administration' : 'Computer Science & AI'),
    department || (wantsAdmin ? 'Systems & Administration' : 'Academic'),
    avatar,
    bio,
    wantsAdmin ? 99 : 1,
    wantsAdmin ? 5000 : 150,
    now,
    now,
    now
  )

  recordDailyActivity(id)
  const createdRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id)
  const cleanUser = sanitizeUser(createdRow)
  const token = signToken(cleanUser)

  recordAuditLog({
    action: wantsAdmin ? 'Admin Created' : 'User Created',
    performedBy: rawUsername,
    performedById: id,
    targetUser: rawUsername,
    targetResource: `user:${id}`,
    status: 'success',
    description: `${cleanUser.name} registered with username @${rawUsername} (${finalRole}).`
  })

  res.status(201).json({ user: cleanUser, token })
}

export function login(req, res) {
  const { identifier, email, password, asAdmin = false } = req.body || {}
  const query = String(identifier || email || '').trim().toLowerCase().replace(/^@/, '')

  if (!query || !password || !String(password).trim()) {
    return res.status(400).json({ error: 'Please enter both your identifier (email/username) and password.' })
  }

  const found = db.prepare(`
    SELECT * FROM users
    WHERE LOWER(email) = ? OR LOWER(username) = ? OR LOWER(name) = ?
    LIMIT 1
  `).get(query, query, query)

  if (!found || !bcrypt.compareSync(String(password).trim(), found.password_hash)) {
    if (asAdmin) {
      recordAuditLog({
        action: 'Failed Admin Login',
        performedBy: query,
        targetUser: query,
        targetResource: 'auth:admin-login',
        status: 'failed',
        description: `Failed administrator login attempt for identifier "${query}".`
      })
    }
    return res.status(401).json({
      error: 'Invalid username/email or password! Please check your credentials or Sign Up.'
    })
  }

  if (found.status === 'suspended') {
    if (asAdmin || found.role === 'admin') {
      recordAuditLog({
        action: 'Failed Admin Login',
        performedBy: found.username,
        performedById: found.id,
        targetUser: found.username,
        targetResource: 'auth:login',
        status: 'failed',
        description: `Suspended account @${found.username} attempted to sign in.`
      })
    }
    return res.status(403).json({
      error: 'This account has been suspended by a platform administrator. Please contact support.'
    })
  }

  if (asAdmin && found.role !== 'admin') {
    recordAuditLog({
      action: 'Failed Admin Login',
      performedBy: found.username,
      performedById: found.id,
      targetUser: found.username,
      targetResource: 'auth:admin-login',
      status: 'failed',
      description: `Non-admin account @${found.username} attempted to sign in via Administrator Portal.`
    })
    return res.status(403).json({
      error: 'This account does not have administrator privileges. Please sign in via the Student Portal.'
    })
  }

  const now = new Date().toISOString()
  db.prepare('UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?').run(now, now, found.id)
  recordDailyActivity(found.id)

  const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(found.id)
  const cleanUser = sanitizeUser(updatedRow)
  const token = signToken(cleanUser)

  recordAuditLog({
    action: cleanUser.role === 'admin' ? 'Admin Login' : 'User Sign In',
    performedBy: cleanUser.username,
    performedById: cleanUser.id,
    targetUser: cleanUser.username,
    targetResource: `user:${cleanUser.id}`,
    status: 'success',
    description: `${cleanUser.name} (@${cleanUser.username}) signed in successfully.`
  })

  res.json({ user: cleanUser, token })
}

export function getMe(req, res) {
  res.json({ user: req.user })
}

export function updateProfile(req, res) {
  const allowedFields = [
    'name',
    'major',
    'department',
    'bio',
    'avatar',
    'avatarRing',
    'bannerStyle',
    'subjects',
    'streak',
    'totalHours',
    'pomodoros',
    'level',
    'xp'
  ]

  const updates = {}
  for (const field of allowedFields) {
    if (req.body && req.body[field] !== undefined) {
      updates[field] = req.body[field]
    }
  }

  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
  if (!current) {
    return res.status(404).json({ error: 'User not found.' })
  }

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE users SET
      name = ?,
      major = ?,
      department = ?,
      bio = ?,
      avatar = ?,
      avatar_ring = ?,
      banner_style = ?,
      subjects = ?,
      streak = ?,
      total_hours = ?,
      pomodoros = ?,
      level = ?,
      xp = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    updates.name !== undefined ? String(updates.name).trim() : current.name,
    updates.major !== undefined ? updates.major : current.major,
    updates.department !== undefined ? updates.department : current.department,
    updates.bio !== undefined ? updates.bio : current.bio,
    updates.avatar !== undefined ? updates.avatar : current.avatar,
    updates.avatarRing !== undefined ? updates.avatarRing : current.avatar_ring,
    updates.bannerStyle !== undefined ? updates.bannerStyle : current.banner_style,
    updates.subjects !== undefined ? JSON.stringify(updates.subjects) : current.subjects,
    updates.streak !== undefined ? Number(updates.streak) : current.streak,
    updates.totalHours !== undefined ? Number(updates.totalHours) : current.total_hours,
    updates.pomodoros !== undefined ? Number(updates.pomodoros) : current.pomodoros,
    updates.level !== undefined ? Number(updates.level) : current.level,
    updates.xp !== undefined ? Number(updates.xp) : current.xp,
    now,
    req.user.id
  )

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
  res.json({ user: sanitizeUser(updated) })
}
