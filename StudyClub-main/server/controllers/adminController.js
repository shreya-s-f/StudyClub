import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { db } from '../config/db.js'
import { sanitizeUser } from '../utils/sanitize.js'
import { recordAuditLog } from '../services/auditService.js'

// ──────────────────────────────────────────────────────────
// DASHBOARD & ANALYTICS
// ──────────────────────────────────────────────────────────

export function getDashboard(req, res) {
  const userStats = db.prepare(`
    SELECT
      COUNT(*) AS totalUsers,
      SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS adminCount,
      SUM(CASE WHEN role != 'admin' THEN 1 ELSE 0 END) AS studentCount,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeUsers,
      SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspendedUsers
    FROM users
  `).get()

  const clubStats = db.prepare(`
    SELECT
      COUNT(*) AS totalClubs,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeClubs,
      SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspendedClubs
    FROM study_clubs
    WHERE status != 'archived'
  `).get()

  const memberCountRow = db.prepare(`
    SELECT COUNT(*) AS totalMembers
    FROM club_members cm
    JOIN study_clubs c ON c.id = cm.club_id
    WHERE c.status = 'active'
  `).get()

  const taskStats = db.prepare(`
    SELECT
      COUNT(*) AS totalTasks,
      SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) AS completedTasks
    FROM tasks
  `).get()

  const annStats = db.prepare(`
    SELECT
      COUNT(*) AS totalAnnouncements,
      SUM(CASE WHEN active = 1 AND status = 'active' THEN 1 ELSE 0 END) AS activeBroadcasts
    FROM announcements
  `).get()

  const totalTasks = taskStats.totalTasks || 0
  const completedTasks = taskStats.completedTasks || 0
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  res.json({
    accounts: {
      total: userStats.totalUsers || 0,
      adminCount: userStats.adminCount || 0,
      studentCount: userStats.studentCount || 0,
      activeUsers: userStats.activeUsers || 0,
      suspendedUsers: userStats.suspendedUsers || 0
    },
    studyClubs: {
      total: clubStats.totalClubs || 0,
      activeClubs: clubStats.activeClubs || 0,
      suspendedClubs: clubStats.suspendedClubs || 0,
      totalMembers: memberCountRow.totalMembers || 0
    },
    tasks: {
      total: totalTasks,
      completed: completedTasks,
      completionRate
    },
    broadcasts: {
      total: annStats.totalAnnouncements || 0,
      active: annStats.activeBroadcasts || 0
    }
  })
}

export function getAnalytics(req, res) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString()

  const usersTotal = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt
  const newUsers = db.prepare('SELECT COUNT(*) AS cnt FROM users WHERE created_at >= ?').get(sevenDaysAgo).cnt
  const activeUsers = db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE status = 'active'").get().cnt

  const totalClubs = db.prepare("SELECT COUNT(*) AS cnt FROM study_clubs WHERE status != 'archived'").get().cnt
  const activeClubs = db.prepare("SELECT COUNT(*) AS cnt FROM study_clubs WHERE status = 'active'").get().cnt

  const totalTasks = db.prepare('SELECT COUNT(*) AS cnt FROM tasks').get().cnt
  const completedTasks = db.prepare('SELECT COUNT(*) AS cnt FROM tasks WHERE is_completed = 1').get().cnt
  const totalNotes = db.prepare('SELECT COUNT(*) AS cnt FROM notes').get().cnt
  const totalAnnouncements = db.prepare('SELECT COUNT(*) AS cnt FROM announcements').get().cnt

  const studyTotals = db.prepare(`
    SELECT
      COALESCE(SUM(total_hours), 0) AS totalStudyHours,
      COALESCE(SUM(pomodoros), 0) AS totalPomodoros
    FROM users
  `).get()

  // Group user registrations by date (last 14 days or all existing)
  const userGrowth = db.prepare(`
    SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS count
    FROM users
    GROUP BY substr(created_at, 1, 10)
    ORDER BY date ASC
    LIMIT 14
  `).all()

  // Club activity breakdown (top clubs by member + task count)
  const clubActivity = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.status,
      (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS members,
      (SELECT COUNT(*) FROM tasks t WHERE t.club_id = c.id) AS tasks,
      (SELECT COUNT(*) FROM notes n WHERE n.club_id = c.id) AS resources
    FROM study_clubs c
    WHERE c.status != 'archived'
    ORDER BY members DESC, tasks DESC
    LIMIT 8
  `).all()

  res.json({
    summary: {
      totalUsers: usersTotal,
      newUsersLast7Days: newUsers,
      activeUsers,
      totalStudyClubs: totalClubs,
      activeStudyClubs: activeClubs,
      totalTasks,
      completedTasks,
      taskCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      totalResources: totalNotes,
      totalAnnouncements,
      totalStudyHours: Number((studyTotals.totalStudyHours || 0).toFixed(1)),
      totalPomodoros: studyTotals.totalPomodoros || 0
    },
    charts: {
      userGrowth,
      clubActivity
    }
  })
}

// ──────────────────────────────────────────────────────────
// USER & ACCESS MANAGEMENT + ADMIN MANAGEMENT
// ──────────────────────────────────────────────────────────

export function getUsers(req, res) {
  const { search = '', role = 'all', status = 'all' } = req.query
  const conditions = []
  const params = []

  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`
    conditions.push(`(LOWER(name) LIKE ? OR LOWER(username) LIKE ? OR LOWER(email) LIKE ? OR LOWER(COALESCE(major, '')) LIKE ? OR LOWER(COALESCE(department, '')) LIKE ?)`)
    params.push(q, q, q, q, q)
  }

  if (role !== 'all') {
    conditions.push('role = ?')
    params.push(role)
  }

  if (status !== 'all') {
    conditions.push('status = ?')
    params.push(status)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const rows = db.prepare(`SELECT * FROM users ${whereClause} ORDER BY created_at DESC`).all(...params)

  res.json({ users: rows.map(sanitizeUser) })
}

export function getUserById(req, res) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!row) {
    return res.status(404).json({ error: 'User not found.' })
  }

  const memberships = db.prepare(`
    SELECT c.id, c.name, c.join_code, cm.role AS club_role, cm.joined_at
    FROM club_members cm
    JOIN study_clubs c ON c.id = cm.club_id
    WHERE cm.user_id = ?
  `).all(row.id)

  const recentActivity = db.prepare(`
    SELECT * FROM audit_logs
    WHERE performed_by = ? OR target_user = ?
    ORDER BY timestamp DESC
    LIMIT 10
  `).all(row.username, row.username)

  res.json({
    user: sanitizeUser(row),
    memberships,
    recentActivity
  })
}

export function createAdmin(req, res) {
  const { name, username, email, password, department = 'Platform Operations', adminPasscode } = req.body || {}

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Admin full name is required.' })
  }
  if (!email || !String(email).trim()) {
    return res.status(400).json({ error: 'Official admin email is required.' })
  }
  if (!password || String(password).trim().length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' })
  }

  const expectedPasscode = (process.env.ADMIN_PASSCODE || 'ADMIN2026').trim().toUpperCase()
  const suppliedPasscode = String(adminPasscode || '').trim().toUpperCase()
  if (expectedPasscode && suppliedPasscode !== expectedPasscode) {
    recordAuditLog({
      action: 'Admin Creation Denied',
      performedBy: req.user.username,
      performedById: req.user.id,
      targetUser: username,
      targetResource: 'admin:create',
      status: 'failed',
      description: `Admin @${req.user.username} failed passcode verification when creating @${username}.`
    })
    return res.status(403).json({ error: 'Invalid Admin Security Passcode.' })
  }

  const cleanEmail = String(email).trim().toLowerCase()
  const cleanUsername = String(username || name.replace(/\s+/g, '_')).trim().toLowerCase().replace(/^@/, '')

  if (cleanUsername.length < 3 || !/^[a-zA-Z0-9_-]+$/.test(cleanUsername)) {
    return res.status(400).json({ error: 'Username must be at least 3 valid alphanumeric/underscore/dash characters.' })
  }

  const dupEmail = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail)
  if (dupEmail) return res.status(409).json({ error: `Email "${cleanEmail}" is already registered.` })

  const dupUser = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(cleanUsername)
  if (dupUser) return res.status(409).json({ error: `Username "@${cleanUsername}" is already taken.` })

  const now = new Date().toISOString()
  const id = `usr-admin-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const passwordHash = bcrypt.hashSync(String(password).trim(), 10)
  const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanUsername)}`

  db.prepare(`
    INSERT INTO users (
      id, name, username, email, password_hash, role, is_primary_admin,
      major, department, avatar, bio, streak, total_hours, pomodoros,
      level, xp, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'admin', 0, 'Platform Administration', ?, ?, ?, 1, 0, 0, 99, 5000, 'active', ?, ?)
  `).run(
    id,
    String(name).trim(),
    cleanUsername,
    cleanEmail,
    passwordHash,
    String(department).trim() || 'Platform Operations',
    avatar,
    `Platform Administrator (@${cleanUsername}) registered by @${req.user.username}.`,
    now,
    now
  )

  const created = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id))

  recordAuditLog({
    action: 'Admin Created',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: cleanUsername,
    targetResource: `user:${id}`,
    status: 'success',
    description: `Admin @${req.user.username} registered new administrator @${cleanUsername} (${department}).`
  })

  res.status(201).json({ user: created })
}

export function promoteUser(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'User not found.' })
  if (target.role === 'admin') {
    return res.status(400).json({ error: `@${target.username} is already an administrator.` })
  }

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE users
    SET role = 'admin', level = MAX(level, 99), xp = MAX(xp, 5000), updated_at = ?
    WHERE id = ?
  `).run(now, target.id)

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(target.id))

  recordAuditLog({
    action: 'User Promoted',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: updated.username,
    targetResource: `user:${updated.id}`,
    status: 'success',
    description: `Admin @${req.user.username} promoted @${updated.username} from Student to Admin.`
  })

  res.json({ user: updated })
}

export function demoteUser(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'User not found.' })

  if (target.id === req.user.id) {
    return res.status(403).json({ error: 'Security policy: You cannot remove admin privileges from your own active session.' })
  }
  if (target.is_primary_admin) {
    return res.status(403).json({ error: 'Security policy: Primary Super Admin cannot be demoted.' })
  }
  if (target.role !== 'admin') {
    return res.status(400).json({ error: `@${target.username} is already a student.` })
  }

  const now = new Date().toISOString()
  db.prepare(`UPDATE users SET role = 'student', updated_at = ? WHERE id = ?`).run(now, target.id)

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(target.id))

  recordAuditLog({
    action: 'User Demoted',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: updated.username,
    targetResource: `user:${updated.id}`,
    status: 'warning',
    description: `Admin @${req.user.username} demoted @${updated.username} from Admin to Student.`
  })

  res.json({ user: updated })
}

export function suspendUser(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'User not found.' })

  if (target.id === req.user.id) {
    return res.status(403).json({ error: 'Security policy: You cannot suspend your own logged-in administrator account.' })
  }
  if (target.is_primary_admin) {
    return res.status(403).json({ error: 'Security policy: Primary Super Admin cannot be suspended.' })
  }

  const reason = String(req.body?.reason || '').trim() || 'Policy violation / Administrative action'
  const now = new Date().toISOString()

  db.prepare(`
    UPDATE users SET status = 'suspended', suspension_reason = ?, updated_at = ? WHERE id = ?
  `).run(reason, now, target.id)

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(target.id))

  recordAuditLog({
    action: 'User Suspended',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: updated.username,
    targetResource: `user:${updated.id}`,
    status: 'warning',
    description: `Admin @${req.user.username} suspended @${updated.username}. Reason: ${reason}`
  })

  res.json({ user: updated })
}

export function activateUser(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'User not found.' })

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE users SET status = 'active', suspension_reason = NULL, updated_at = ? WHERE id = ?
  `).run(now, target.id)

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(target.id))

  recordAuditLog({
    action: 'User Activated',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: updated.username,
    targetResource: `user:${updated.id}`,
    status: 'success',
    description: `Admin @${req.user.username} reactivated account @${updated.username}.`
  })

  res.json({ user: updated })
}

export function deleteUser(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'User not found.' })

  if (target.id === req.user.id) {
    return res.status(403).json({ error: 'Security policy: You cannot delete your own logged-in administrator account.' })
  }
  if (target.is_primary_admin) {
    return res.status(403).json({ error: 'Security policy: Primary Super Admin cannot be deleted.' })
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(target.id)

  recordAuditLog({
    action: 'User Deleted',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetUser: target.username,
    targetResource: `user:${target.id}`,
    status: 'warning',
    description: `Admin @${req.user.username} permanently deleted user @${target.username} (${target.email}).`
  })

  res.json({ deletedId: target.id, username: target.username })
}

// ──────────────────────────────────────────────────────────
// STUDY CLUBS MODERATION
// ──────────────────────────────────────────────────────────

export function getStudyClubs(req, res) {
  const { search = '', status = 'all' } = req.query
  const conditions = ["c.status != 'archived'"]
  const params = []

  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`
    conditions.push(`(LOWER(c.name) LIKE ? OR LOWER(c.join_code) LIKE ? OR LOWER(COALESCE(c.owner_name, '')) LIKE ?)`)
    params.push(q, q, q)
  }

  if (status !== 'all') {
    conditions.push('c.status = ?')
    params.push(status)
  }

  const clubs = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c
    WHERE ${conditions.join(' AND ')}
    ORDER BY c.created_at DESC
  `).all(...params)

  res.json({ clubs })
}

export function getStudyClubById(req, res) {
  const club = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c
    WHERE c.id = ?
  `).get(req.params.id)

  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const members = db.prepare(`
    SELECT u.id, u.name, u.username, u.email, u.avatar, u.role AS platform_role, cm.role AS club_role, cm.joined_at
    FROM club_members cm
    JOIN users u ON u.id = cm.user_id
    WHERE cm.club_id = ?
    ORDER BY cm.joined_at ASC
  `).all(club.id)

  const taskCount = db.prepare('SELECT COUNT(*) AS cnt FROM tasks WHERE club_id = ?').get(club.id).cnt
  const noteCount = db.prepare('SELECT COUNT(*) AS cnt FROM notes WHERE club_id = ?').get(club.id).cnt

  res.json({ club, members, stats: { taskCount, noteCount } })
}

export function createAdminStudyClub(req, res) {
  const { name, description = '' } = req.body || {}
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Study club name is required.' })
  }

  const now = new Date().toISOString()
  const id = `club-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase()
  const ownerName = `Admin (${req.user.name})`

  db.prepare(`
    INSERT INTO study_clubs (id, name, join_code, owner_id, owner_name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(id, String(name).trim(), joinCode, req.user.id, ownerName, String(description).trim(), now, now)

  db.prepare(`
    INSERT INTO club_members (id, club_id, user_id, role, joined_at)
    VALUES (?, ?, ?, 'owner', ?)
  `).run(`cm-${Date.now()}`, id, req.user.id, now)

  const club = db.prepare('SELECT *, 1 AS member_count FROM study_clubs WHERE id = ?').get(id)

  recordAuditLog({
    action: 'Study Club Created',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `club:${id}`,
    status: 'success',
    description: `Admin @${req.user.username} created study club "${club.name}" (Code: ${joinCode}).`
  })

  res.status(201).json({ club })
}

export function approveStudyClub(req, res) {
  const club = db.prepare('SELECT * FROM study_clubs WHERE id = ?').get(req.params.id)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const now = new Date().toISOString()
  db.prepare(`UPDATE study_clubs SET status = 'active', updated_at = ? WHERE id = ?`).run(now, club.id)

  const updated = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c WHERE c.id = ?
  `).get(club.id)

  recordAuditLog({
    action: 'Study Club Modified',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `club:${club.id}`,
    status: 'success',
    description: `Admin @${req.user.username} approved/activated study club "${club.name}".`
  })

  res.json({ club: updated })
}

export function suspendStudyClub(req, res) {
  const club = db.prepare('SELECT * FROM study_clubs WHERE id = ?').get(req.params.id)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const nextStatus = club.status === 'suspended' ? 'active' : 'suspended'
  const now = new Date().toISOString()
  db.prepare('UPDATE study_clubs SET status = ?, updated_at = ? WHERE id = ?').run(nextStatus, now, club.id)

  const updated = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c WHERE c.id = ?
  `).get(club.id)

  recordAuditLog({
    action: 'Study Club Modified',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `club:${club.id}`,
    status: nextStatus === 'suspended' ? 'warning' : 'success',
    description: `Admin @${req.user.username} changed study club "${club.name}" status to ${nextStatus}.`
  })

  res.json({ club: updated })
}

export function deleteStudyClub(req, res) {
  const club = db.prepare('SELECT * FROM study_clubs WHERE id = ?').get(req.params.id)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const permanent = req.query.permanent === 'true'
  if (permanent) {
    db.prepare('DELETE FROM study_clubs WHERE id = ?').run(club.id)
  } else {
    db.prepare("UPDATE study_clubs SET status = 'archived', updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), club.id)
  }

  recordAuditLog({
    action: 'Study Club Modified',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `club:${club.id}`,
    status: 'warning',
    description: `Admin @${req.user.username} ${permanent ? 'permanently deleted' : 'archived/disbanded'} study club "${club.name}".`
  })

  res.json({ deletedId: club.id, archived: !permanent })
}

// ──────────────────────────────────────────────────────────
// BROADCASTS & ANNOUNCEMENTS
// ──────────────────────────────────────────────────────────

function formatAnnouncement(a) {
  return {
    id: a.id,
    title: a.title,
    message: a.message,
    type: a.type,
    targetAudience: a.target_audience,
    targetClubId: a.target_club_id,
    status: a.status,
    active: Boolean(a.active),
    createdBy: a.created_by_username || a.created_by || 'admin',
    createdAt: a.created_at,
    updatedAt: a.updated_at
  }
}

export function getAnnouncements(req, res) {
  const rows = db.prepare('SELECT * FROM announcements ORDER BY created_at DESC').all()
  res.json({ announcements: rows.map(formatAnnouncement) })
}

export function createAnnouncement(req, res) {
  const {
    title,
    message,
    type = 'info',
    targetAudience = 'All Users',
    targetClubId = null,
    active = true
  } = req.body || {}

  if (!title || !String(title).trim() || !message || !String(message).trim()) {
    return res.status(400).json({ error: 'Announcement title and message are required.' })
  }

  const now = new Date().toISOString()
  const id = `ann-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const isActive = active ? 1 : 0
  const status = active ? 'active' : 'inactive'

  db.prepare(`
    INSERT INTO announcements (
      id, title, message, type, target_audience, target_club_id,
      status, active, created_by, created_by_username, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(title).trim(),
    String(message).trim(),
    type,
    targetAudience,
    targetAudience === 'Specific Study Club' ? targetClubId : null,
    status,
    isActive,
    req.user.id,
    req.user.username,
    now,
    now
  )

  const row = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id)

  recordAuditLog({
    action: 'Announcement Created',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `announcement:${id}`,
    status: 'success',
    description: `Admin @${req.user.username} published broadcast "${title.trim()}" for ${targetAudience}.`
  })

  res.status(201).json({ announcement: formatAnnouncement(row) })
}

export function updateAnnouncement(req, res) {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Announcement not found.' })

  const { title, message, type, targetAudience, targetClubId, active } = req.body || {}
  const nextTitle = title !== undefined ? String(title).trim() : existing.title
  const nextMessage = message !== undefined ? String(message).trim() : existing.message
  const nextType = type !== undefined ? type : existing.type
  const nextAudience = targetAudience !== undefined ? targetAudience : existing.target_audience
  const nextClubId = nextAudience === 'Specific Study Club'
    ? (targetClubId !== undefined ? targetClubId : existing.target_club_id)
    : null
  const nextActive = active !== undefined ? (active ? 1 : 0) : existing.active
  const nextStatus = nextActive ? 'active' : 'inactive'
  const now = new Date().toISOString()

  db.prepare(`
    UPDATE announcements SET
      title = ?, message = ?, type = ?, target_audience = ?, target_club_id = ?,
      status = ?, active = ?, updated_at = ?
    WHERE id = ?
  `).run(nextTitle, nextMessage, nextType, nextAudience, nextClubId, nextStatus, nextActive, now, existing.id)

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(existing.id)

  recordAuditLog({
    action: 'Announcement Edited',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `announcement:${existing.id}`,
    status: 'success',
    description: `Admin @${req.user.username} updated broadcast "${nextTitle}".`
  })

  res.json({ announcement: formatAnnouncement(updated) })
}

export function toggleAnnouncement(req, res) {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Announcement not found.' })

  const nextActive = existing.active ? 0 : 1
  const nextStatus = nextActive ? 'active' : 'inactive'
  const now = new Date().toISOString()

  db.prepare('UPDATE announcements SET active = ?, status = ?, updated_at = ? WHERE id = ?')
    .run(nextActive, nextStatus, now, existing.id)

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(existing.id)

  recordAuditLog({
    action: 'Announcement Edited',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `announcement:${existing.id}`,
    status: 'success',
    description: `Admin @${req.user.username} ${nextActive ? 'activated' : 'muted'} broadcast "${existing.title}".`
  })

  res.json({ announcement: formatAnnouncement(updated) })
}

export function deleteAnnouncement(req, res) {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Announcement not found.' })

  db.prepare('DELETE FROM announcements WHERE id = ?').run(existing.id)

  recordAuditLog({
    action: 'Announcement Deleted',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: `announcement:${existing.id}`,
    status: 'warning',
    description: `Admin @${req.user.username} deleted broadcast "${existing.title}".`
  })

  res.json({ deletedId: existing.id })
}

// ──────────────────────────────────────────────────────────
// SECURITY AUDIT LOGS (IMMUTABLE)
// ──────────────────────────────────────────────────────────

export function getAuditLogs(req, res) {
  const { search = '', action = 'all', admin = 'all', date = '', page = 1, limit = 20 } = req.query
  const conditions = []
  const params = []

  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`
    conditions.push(`(LOWER(action) LIKE ? OR LOWER(description) LIKE ? OR LOWER(COALESCE(performed_by, '')) LIKE ? OR LOWER(COALESCE(target_user, '')) LIKE ?)`)
    params.push(q, q, q, q)
  }

  if (action !== 'all') {
    conditions.push('action = ?')
    params.push(action)
  }

  if (admin !== 'all') {
    conditions.push('performed_by = ?')
    params.push(admin)
  }

  if (date && String(date).trim()) {
    conditions.push('substr(timestamp, 1, 10) = ?')
    params.push(String(date).trim())
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20))
  const offset = (pageNum - 1) * limitNum

  const total = db.prepare(`SELECT COUNT(*) AS cnt FROM audit_logs ${whereClause}`).get(...params).cnt
  const rows = db.prepare(`
    SELECT * FROM audit_logs ${whereClause}
    ORDER BY timestamp DESC
    LIMIT ? OFFSET ?
  `).all(...params, limitNum, offset)

  const distinctActions = db.prepare('SELECT DISTINCT action FROM audit_logs ORDER BY action ASC').all().map(r => r.action)
  const distinctAdmins = db.prepare('SELECT DISTINCT performed_by FROM audit_logs WHERE performed_by IS NOT NULL ORDER BY performed_by ASC').all().map(r => r.performed_by)

  res.json({
    logs: rows.map(r => ({
      id: r.id,
      action: r.action,
      performedBy: r.performed_by,
      actor: r.performed_by,
      targetUser: r.target_user,
      targetResource: r.target_resource,
      status: r.status,
      description: r.description,
      details: r.description,
      timestamp: r.timestamp
    })),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum))
    },
    filters: {
      actions: distinctActions,
      admins: distinctAdmins
    }
  })
}

// ──────────────────────────────────────────────────────────
// SAFE EXPORT JSON (NO PASSWORDS, NO TOKENS, NO SECRETS)
// ──────────────────────────────────────────────────────────

export function exportAdminData(req, res) {
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all().map(sanitizeUser)
  const clubs = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c ORDER BY c.created_at DESC
  `).all()
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY created_at DESC').all().map(formatAnnouncement)
  const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 200').all()
  const taskCounts = db.prepare(`
    SELECT COUNT(*) AS totalTasks, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) AS completedTasks FROM tasks
  `).get()

  recordAuditLog({
    action: 'Admin Data Exported',
    performedBy: req.user.username,
    performedById: req.user.id,
    targetResource: 'admin:export',
    status: 'success',
    description: `Admin @${req.user.username} exported platform administration report (JSON).`
  })

  res.json({
    exportDate: new Date().toISOString(),
    exportedBy: req.user.username,
    stats: {
      totalUsers: users.length,
      totalClubs: clubs.length,
      totalTasks: taskCounts.totalTasks || 0,
      completedTasks: taskCounts.completedTasks || 0,
      totalAnnouncements: announcements.length
    },
    users,
    clubs,
    announcements,
    auditLogs
  })
}
