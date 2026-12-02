import crypto from 'node:crypto'
import { db } from '../config/db.js'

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
  const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase()

  db.prepare(`
    INSERT INTO study_clubs (id, name, join_code, owner_id, owner_name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(id, String(name).trim(), joinCode, req.user.id, req.user.name, String(description || '').trim(), now, now)

  db.prepare(`
    INSERT INTO club_members (id, club_id, user_id, role, joined_at)
    VALUES (?, ?, ?, 'owner', ?)
  `).run(`cm-${Date.now()}`, id, req.user.id, now)

  const club = db.prepare('SELECT *, 1 AS member_count FROM study_clubs WHERE id = ?').get(id)
  res.status(201).json({ club })
}
