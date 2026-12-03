import crypto from 'node:crypto'
import { db } from '../config/db.js'
import { recordDailyActivity, getUserAchievementsPayload } from '../services/activityService.js'

export function getActiveAnnouncementsForUser(req, res) {
  const userRole = req.user?.role || 'student'
  const rows = db.prepare(`
    SELECT * FROM announcements
    WHERE active = 1 AND status = 'active'
    ORDER BY created_at DESC
  `).all()

  const userClubs = db.prepare('SELECT club_id FROM club_members WHERE user_id = ?')
    .all(req.user.id)
    .map(r => r.club_id)

  const filtered = rows.filter(a => {
    if (a.target_audience === 'All Users') return true
    if (a.target_audience === 'Students') return userRole === 'student'
    if (a.target_audience === 'Admins') return userRole === 'admin'
    if (a.target_audience === 'Specific Study Club') {
      return userRole === 'admin' || (a.target_club_id && userClubs.includes(a.target_club_id))
    }
    return true
  })

  res.json({
    announcements: filtered.map(a => ({
      id: a.id,
      title: a.title,
      message: a.message,
      type: a.type,
      targetAudience: a.target_audience,
      targetClubId: a.target_club_id,
      status: a.status,
      active: Boolean(a.active),
      createdBy: a.created_by_username || a.created_by,
      createdAt: a.created_at,
      updatedAt: a.updated_at
    }))
  })
}

// ── STUDY CLUBS ──

export function listStudyClubs(req, res) {
  const clubs = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c
    WHERE c.status = 'active'
    ORDER BY c.created_at DESC
  `).all()

  res.json({ clubs })
}

export function createStudyClub(req, res) {
  const { name, description } = req.body || {}
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Club name is required.' })
  }

  const now = new Date().toISOString()
  const id = `club-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const prefix = String(name).replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase() || 'CLUB'
  const joinCode = `${prefix}${Math.floor(100 + Math.random() * 900)}`

  db.prepare(`
    INSERT INTO study_clubs (id, name, join_code, owner_id, owner_name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(id, String(name).trim(), joinCode, req.user.id, req.user.name, String(description || '').trim(), now, now)

  db.prepare(`
    INSERT INTO club_members (id, club_id, user_id, role, joined_at)
    VALUES (?, ?, ?, 'owner', ?)
  `).run(`cm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`, id, req.user.id, now)

  const club = db.prepare('SELECT *, 1 AS member_count FROM study_clubs WHERE id = ?').get(id)
  recordDailyActivity(req.user.id)
  res.status(201).json({ club })
}

export function joinStudyClubByCode(req, res) {
  const code = String(req.body?.code || '').trim().toUpperCase()
  if (!code) {
    return res.status(400).json({ error: 'Join code is required.' })
  }

  const club = db.prepare("SELECT * FROM study_clubs WHERE UPPER(join_code) = ? AND status = 'active'").get(code)
  if (!club) {
    return res.status(404).json({ error: 'Invalid Study Club code! Please check and try again.' })
  }

  const existing = db.prepare('SELECT id FROM club_members WHERE club_id = ? AND user_id = ?').get(club.id, req.user.id)
  if (!existing) {
    db.prepare(`
      INSERT INTO club_members (id, club_id, user_id, role, joined_at)
      VALUES (?, ?, ?, 'member', ?)
    `).run(`cm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`, club.id, req.user.id, new Date().toISOString())
    db.prepare('UPDATE users SET xp = xp + 15, updated_at = ? WHERE id = ?').run(new Date().toISOString(), req.user.id)
    recordDailyActivity(req.user.id)
  }

  const updated = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM club_members cm WHERE cm.club_id = c.id) AS member_count
    FROM study_clubs c WHERE c.id = ?
  `).get(club.id)

  res.json({ club: updated })
}

export function deleteOwnStudyClub(req, res) {
  const club = db.prepare('SELECT * FROM study_clubs WHERE id = ?').get(req.params.id)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  if (club.owner_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the club owner or an administrator can delete this club.' })
  }

  db.prepare("UPDATE study_clubs SET status = 'archived', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), club.id)

  res.json({ ok: true })
}

// ── TASKS ──

export function listTasks(req, res) {
  const rows = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all()
    : db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id)

  res.json({
    tasks: rows.map(t => ({
      ...t,
      is_completed: Boolean(t.is_completed)
    }))
  })
}

export function createTask(req, res) {
  const { title, club_id = null, club_name = null, status = 'todo', priority = 'medium', due_date = null } = req.body || {}
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Task title is required.' })
  }

  const now = new Date().toISOString()
  const id = `task-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const isCompleted = status === 'completed' ? 1 : 0

  db.prepare(`
    INSERT INTO tasks (id, user_id, club_id, club_name, title, is_completed, status, priority, due_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, club_id, club_name, String(title).trim(), isCompleted, status, priority, due_date, now, now)

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  res.status(201).json({ task: { ...row, is_completed: Boolean(row.is_completed) } })
}

export function updateTask(req, res) {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Task not found.' })
  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You cannot modify another user’s task.' })
  }

  const { title, is_completed, status, priority, due_date } = req.body || {}
  const nextCompleted = is_completed !== undefined
    ? (is_completed ? 1 : 0)
    : (status === 'completed' ? 1 : existing.is_completed)
  const nextStatus = status !== undefined
    ? status
    : (is_completed !== undefined ? (is_completed ? 'completed' : 'todo') : existing.status)

  db.prepare(`
    UPDATE tasks SET title = ?, is_completed = ?, status = ?, priority = ?, due_date = ?, updated_at = ?
    WHERE id = ?
  `).run(
    title !== undefined ? String(title).trim() : existing.title,
    nextCompleted,
    nextStatus,
    priority !== undefined ? priority : existing.priority,
    due_date !== undefined ? due_date : existing.due_date,
    new Date().toISOString(),
    existing.id
  )

  if (!existing.is_completed && nextCompleted === 1) {
    db.prepare('UPDATE users SET xp = xp + 15, updated_at = ? WHERE id = ?').run(new Date().toISOString(), req.user.id)
    recordDailyActivity(req.user.id, { tasksCompleted: 1 })
  }

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(existing.id)
  res.json({ task: { ...updated, is_completed: Boolean(updated.is_completed) } })
}

export function deleteTask(req, res) {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Task not found.' })
  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You cannot delete another user’s task.' })
  }

  db.prepare('DELETE FROM tasks WHERE id = ?').run(existing.id)
  res.json({ ok: true })
}

// ── NOTES / SHARED RESOURCES ──

export function listNotes(req, res) {
  const rows = db.prepare('SELECT * FROM notes ORDER BY created_at DESC').all()
  res.json({ notes: rows })
}

export function createNote(req, res) {
  const { title, content = '', club_id = null, club_name = null, type = 'text', url = null } = req.body || {}
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Note title is required.' })
  }

  const now = new Date().toISOString()
  const id = `note-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`

  db.prepare(`
    INSERT INTO notes (id, user_id, club_id, club_name, type, title, content, url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, club_id, club_name, type, String(title).trim(), content, url, now)

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id)
  res.status(201).json({ note })
}

export function deleteNote(req, res) {
  const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Note not found.' })
  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' })
  }
  db.prepare('DELETE FROM notes WHERE id = ?').run(existing.id)
  res.json({ ok: true })
}

// ── LEADERBOARD & POMODORO ──

export function getLeaderboard(req, res) {
  const rows = db.prepare(`
    SELECT id AS user_id, name, username, avatar, total_hours, pomodoros AS pomodoros_completed, streak, level
    FROM users
    WHERE status = 'active'
    ORDER BY total_hours DESC, pomodoros DESC
    LIMIT 20
  `).all()

  const leaderboard = rows.map((r, i) => ({
    rank: i + 1,
    ...r,
    quiz_score: Math.min(100, 80 + (r.level || 1) * 2)
  }))

  res.json({ leaderboard })
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function getTodayDayKey() {
  const jsDay = new Date().getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  return WEEK_DAYS[jsDay === 0 ? 6 : jsDay - 1]
}

function buildWeeklyPayload(userId) {
  const rows = db.prepare(`
    SELECT day_key, hours
    FROM study_sessions
    WHERE user_id = ?
  `).all(userId)

  const byDay = Object.fromEntries(rows.map(r => [r.day_key, Number(r.hours) || 0]))
  const days = WEEK_DAYS.map(day => ({
    day,
    hours: Number((byDay[day] || 0).toFixed(2))
  }))
  const totalHours = Number(days.reduce((sum, d) => sum + d.hours, 0).toFixed(2))
  const maxHours = Math.max(...days.map(d => d.hours))
  const peakDay = maxHours > 0 ? days.find(d => d.hours === maxHours)?.day || null : null

  return { days, totalHours, peakDay }
}

function addStudyHoursForDay(userId, dayKey, addedHours) {
  const now = new Date().toISOString()
  const existing = db.prepare(`
    SELECT id, hours FROM study_sessions WHERE user_id = ? AND day_key = ?
  `).get(userId, dayKey)

  if (existing) {
    const nextHours = Math.min(24, Number((Number(existing.hours || 0) + addedHours).toFixed(2)))
    db.prepare(`
      UPDATE study_sessions SET hours = ?, updated_at = ? WHERE id = ?
    `).run(nextHours, now, existing.id)
  } else {
    const nextHours = Math.min(24, Number(addedHours.toFixed(2)))
    db.prepare(`
      INSERT INTO study_sessions (id, user_id, day_key, hours, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`ss-${userId}-${dayKey}`, userId, dayKey, nextHours, now)
  }
}

export function getWeeklyStudyHours(req, res) {
  res.json(buildWeeklyPayload(req.user.id))
}

export function logStudyHours(req, res) {
  const day = req.body?.day || getTodayDayKey()
  if (!WEEK_DAYS.includes(day)) {
    return res.status(400).json({ error: 'Invalid day. Must be Mon through Sun.' })
  }

  const addedHours = Number(req.body?.hours)
  if (!Number.isFinite(addedHours) || addedHours <= 0 || addedHours > 16) {
    return res.status(400).json({ error: 'Hours must be between 0.1 and 16.' })
  }

  const now = new Date().toISOString()
  addStudyHoursForDay(req.user.id, day, addedHours)

  db.prepare(`
    UPDATE users
    SET total_hours = ROUND(total_hours + ?, 2),
        xp = xp + ?,
        updated_at = ?
    WHERE id = ?
  `).run(Number(addedHours.toFixed(2)), Math.round(addedHours * 20), now, req.user.id)

  recordDailyActivity(req.user.id, { studyMinutes: Math.round(addedHours * 60) })

  res.json({ ok: true, ...buildWeeklyPayload(req.user.id) })
}

export function recordPomodoroSession(req, res) {
  const durationMinutes = Math.max(1, Number(req.body?.durationMinutes) || 25)
  const addedHours = Number((durationMinutes / 60).toFixed(2))
  const now = new Date().toISOString()

  db.prepare(`
    UPDATE users
    SET pomodoros = pomodoros + 1,
        total_hours = ROUND(total_hours + ?, 2),
        xp = xp + 25,
        updated_at = ?
    WHERE id = ?
  `).run(addedHours, now, req.user.id)

  addStudyHoursForDay(req.user.id, getTodayDayKey(), addedHours)
  recordDailyActivity(req.user.id, { studyMinutes: durationMinutes, pomodoros: 1 })

  res.json({ ok: true, addedHours, ...buildWeeklyPayload(req.user.id) })
}

export function recordAiActivity(req, res) {
  const now = new Date().toISOString()
  db.prepare('UPDATE users SET xp = xp + 10, updated_at = ? WHERE id = ?').run(now, req.user.id)
  recordDailyActivity(req.user.id, { aiUses: 1 })
  res.json({ ok: true, ...getUserAchievementsPayload(req.user.id) })
}

export function getAchievements(req, res) {
  res.json(getUserAchievementsPayload(req.user.id))
}

export function getClubWorkspace(req, res) {
  const clubId = req.params.id
  const club = db.prepare('SELECT id, name FROM study_clubs WHERE id = ?').get(clubId)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const members = db.prepare(`
    SELECT u.id, u.name, u.username, u.avatar, u.total_hours, u.pomodoros, u.streak, u.level, cm.role AS club_role,
           cp.mic_on, cp.cam_on, cp.hand_raised, cp.focus_tag, cp.snapshot, cp.updated_at AS presence_updated_at
    FROM club_members cm
    JOIN users u ON u.id = cm.user_id
    LEFT JOIN club_presence cp ON cp.club_id = cm.club_id AND cp.user_id = cm.user_id
    WHERE cm.club_id = ?
    ORDER BY u.total_hours DESC, u.pomodoros DESC
  `).all(clubId).map((m) => {
    const isFresh = m.presence_updated_at && (Date.now() - new Date(m.presence_updated_at).getTime() < 20000)
    return {
      ...m,
      mic_on: Boolean(isFresh && m.mic_on),
      cam_on: Boolean(isFresh && m.cam_on),
      hand_raised: Boolean(isFresh && m.hand_raised),
      focus_tag: (isFresh && m.focus_tag) || 'Studying',
      snapshot: (isFresh && m.cam_on && m.snapshot) ? m.snapshot : null
    }
  })

  const messages = db.prepare(`
    SELECT id, club_id, user_id, sender_name, sender_avatar, text, created_at
    FROM club_messages
    WHERE club_id = ?
    ORDER BY created_at ASC
    LIMIT 100
  `).all(clubId)

  const padRow = db.prepare('SELECT content, updated_by, updated_at FROM club_scratchpads WHERE club_id = ?').get(clubId)
  const resources = db.prepare(`
    SELECT id, club_id, user_id, title, tag, added_by, created_at
    FROM club_resources
    WHERE club_id = ?
    ORDER BY created_at DESC
  `).all(clubId)

  const leaderboard = members.map((m, idx) => ({
    rank: idx + 1,
    user_id: m.id,
    name: m.name,
    username: m.username,
    avatar: m.avatar,
    total_hours: Number(m.total_hours || 0),
    pomodoros_completed: Number(m.pomodoros || 0),
    streak: Number(m.streak || 1),
    level: Number(m.level || 1)
  }))

  res.json({
    members,
    messages,
    scratchpad: padRow?.content ?? `Welcome to ${club.name} Shared Notes!\n• Key formulas & definitions\n• Exam topics to review together`,
    resources,
    leaderboard
  })
}

export function postClubMessage(req, res) {
  const clubId = req.params.id
  const text = String(req.body?.text || '').trim()
  if (!text) return res.status(400).json({ error: 'Message cannot be empty.' })

  const club = db.prepare('SELECT id FROM study_clubs WHERE id = ?').get(clubId)
  if (!club) return res.status(404).json({ error: 'Study club not found.' })

  const id = `cmsg-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO club_messages (id, club_id, user_id, sender_name, sender_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, clubId, req.user.id, req.user.name || req.user.username, req.user.avatar || null, text, now)

  recordDailyActivity(req.user.id)
  const message = db.prepare('SELECT * FROM club_messages WHERE id = ?').get(id)
  res.status(201).json({ message })
}

export function saveClubScratchpad(req, res) {
  const clubId = req.params.id
  const content = String(req.body?.content ?? '')
  const now = new Date().toISOString()

  const existing = db.prepare('SELECT club_id FROM club_scratchpads WHERE club_id = ?').get(clubId)
  if (existing) {
    db.prepare('UPDATE club_scratchpads SET content = ?, updated_by = ?, updated_at = ? WHERE club_id = ?')
      .run(content, req.user.name || req.user.username, now, clubId)
  } else {
    db.prepare('INSERT INTO club_scratchpads (club_id, content, updated_by, updated_at) VALUES (?, ?, ?, ?)')
      .run(clubId, content, req.user.name || req.user.username, now)
  }

  res.json({ ok: true, content, updatedAt: now })
}

export function addClubResource(req, res) {
  const clubId = req.params.id
  const title = String(req.body?.title || '').trim()
  const tag = String(req.body?.tag || 'Resource').trim() || 'Resource'
  if (!title) return res.status(400).json({ error: 'Resource title is required.' })

  const id = `cres-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO club_resources (id, club_id, user_id, title, tag, added_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, clubId, req.user.id, title, tag, req.user.name || req.user.username, now)

  const resource = db.prepare('SELECT * FROM club_resources WHERE id = ?').get(id)
  res.status(201).json({ resource })
}

export function deleteClubResource(req, res) {
  const { id: clubId, resourceId } = req.params
  const existing = db.prepare('SELECT * FROM club_resources WHERE id = ? AND club_id = ?').get(resourceId, clubId)
  if (!existing) return res.status(404).json({ error: 'Resource not found.' })
  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You can only remove resources you added.' })
  }
  db.prepare('DELETE FROM club_resources WHERE id = ?').run(resourceId)
  res.json({ ok: true })
}

export function updateClubPresence(req, res) {
  const clubId = req.params.id
  const { micOn = false, camOn = false, handRaised = false, focusTag = 'Studying', snapshot = null } = req.body || {}
  const safeSnapshot = (camOn && typeof snapshot === 'string' && snapshot.startsWith('data:image/') && snapshot.length <= 150000)
    ? snapshot
    : null
  const now = new Date().toISOString()

  db.prepare(`
    INSERT INTO club_presence (club_id, user_id, mic_on, cam_on, hand_raised, focus_tag, snapshot, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(club_id, user_id) DO UPDATE SET
      mic_on = excluded.mic_on,
      cam_on = excluded.cam_on,
      hand_raised = excluded.hand_raised,
      focus_tag = excluded.focus_tag,
      snapshot = excluded.snapshot,
      updated_at = excluded.updated_at
  `).run(
    clubId,
    req.user.id,
    micOn ? 1 : 0,
    camOn ? 1 : 0,
    handRaised ? 1 : 0,
    String(focusTag || 'Studying').slice(0, 32),
    safeSnapshot,
    now
  )

  res.json({ ok: true, updatedAt: now })
}

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
}

function isBlockedHostname(hostname = '') {
  const h = hostname.toLowerCase()
  return (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '::1' ||
    h.startsWith('10.') ||
    h.startsWith('192.168.') ||
    h.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
  )
}

function extractYouTubeId(rawUrl) {
  try {
    const u = new URL(rawUrl)
    const host = u.hostname.replace(/^www\./, '').toLowerCase()
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null
    if (host.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v')
      const parts = u.pathname.split('/').filter(Boolean)
      if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
        return parts[1] || null
      }
    }
  } catch {}
  return null
}

export async function extractUrlContent(req, res) {
  const rawUrl = String(req.body?.url || '').trim()
  let parsedUrl
  try {
    parsedUrl = new URL(rawUrl)
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({ error: 'Only http:// and https:// URLs are supported.' })
    }
    if (isBlockedHostname(parsedUrl.hostname)) {
      return res.status(400).json({ error: 'Local or private network URLs are not allowed.' })
    }
  } catch {
    return res.status(400).json({ error: 'Please enter a valid URL (e.g. https://...)' })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)

  try {
    const ytId = extractYouTubeId(rawUrl)

    if (ytId) {
      const watchUrl = `https://www.youtube.com/watch?v=${ytId}`
      const [pageRes, oembedRes] = await Promise.all([
        fetch(watchUrl, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Accept-Language': 'en-US,en;q=0.9' }
        }),
        fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`, { signal: controller.signal }).catch(() => null)
      ])

      const html = await pageRes.text()
      const oembed = oembedRes && oembedRes.ok ? await oembedRes.json().catch(() => null) : null
      const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i)
      const title = oembed?.title || (titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s*-\s*YouTube$/i, '').trim() : `YouTube Video (${ytId})`)
      const author = oembed?.author_name || ''

      // Extract description & caption track URL from ytInitialPlayerResponse
      let description = ''
      let transcriptText = ''
      const playerMatch = html.match(/ytInitialPlayerResponse\s*=\s*(\{.+?\});/s)
      if (playerMatch) {
        try {
          const playerJson = JSON.parse(playerMatch[1])
          description = playerJson?.videoDetails?.shortDescription || ''
          const tracks = playerJson?.captions?.playerCaptionsTracklistRenderer?.captionTracks || []
          const enTrack = tracks.find(t => (t.languageCode || '').startsWith('en')) || tracks[0]
          if (enTrack?.baseUrl) {
            const capRes = await fetch(enTrack.baseUrl, { signal: controller.signal })
            if (capRes.ok) {
              const capXml = await capRes.text()
              const segments = [...capXml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)]
                .map(m => decodeHtmlEntities(m[1]).replace(/\n+/g, ' ').trim())
                .filter(Boolean)
              transcriptText = segments.join(' ').replace(/\s+/g, ' ').trim()
            }
          }
        } catch {}
      }

      if (!description) {
        const metaDesc = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i)
        if (metaDesc) description = decodeHtmlEntities(metaDesc[1]).trim()
      }

      const sections = [`YouTube Video: ${title}`]
      if (author) sections.push(`Channel: ${author}`)
      if (description) sections.push(`Description:\n${description}`)
      if (transcriptText) sections.push(`Video Transcript:\n${transcriptText.slice(0, 12000)}`)

      const content = sections.join('\n\n').trim()
      if (!transcriptText && !description) {
        return res.status(422).json({ error: 'Could not extract transcript or description from this YouTube video. Try pasting key notes instead.' })
      }

      return res.json({
        ok: true,
        kind: 'youtube',
        title,
        author,
        sourceUrl: watchUrl,
        hasTranscript: Boolean(transcriptText),
        content
      })
    }

    // Website / Article extraction
    const pageRes = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Accept': 'text/html,application/xhtml+xml,text/plain' }
    })

    if (!pageRes.ok) {
      return res.status(422).json({ error: `Website returned HTTP ${pageRes.status}. Try copying and pasting the text instead.` })
    }

    const rawText = await pageRes.text()
    const contentType = pageRes.headers.get('content-type') || ''

    if (!contentType.includes('html')) {
      return res.json({
        ok: true,
        kind: 'website',
        title: parsedUrl.hostname,
        sourceUrl: parsedUrl.toString(),
        content: rawText.slice(0, 14000).trim()
      })
    }

    const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
    const metaMatch = rawText.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i)
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : parsedUrl.hostname
    const metaDesc = metaMatch ? decodeHtmlEntities(metaMatch[1]).replace(/\s+/g, ' ').trim() : ''

    const cleanedBody = rawText
      .replace(/<(script|style|noscript|svg|nav|footer|header|aside)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')

    const bodyText = decodeHtmlEntities(cleanedBody).trim().slice(0, 14000)
    const content = [metaDesc ? `Summary: ${metaDesc}` : '', bodyText].filter(Boolean).join('\n\n').trim()

    if (!content) {
      return res.status(422).json({ error: 'Could not extract readable text from this website. It may require login or JavaScript rendering.' })
    }

    res.json({
      ok: true,
      kind: 'website',
      title,
      sourceUrl: parsedUrl.toString(),
      content
    })
  } catch (err) {
    res.status(422).json({
      error: err.name === 'AbortError'
        ? 'Request timed out while fetching that link.'
        : 'Could not fetch that URL. Please check the link or paste the text directly.'
    })
  } finally {
    clearTimeout(timer)
  }
}
