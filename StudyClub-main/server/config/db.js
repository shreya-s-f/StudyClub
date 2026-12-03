import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(__dirname, '..')
const defaultDbPath = process.env.VERCEL ? '/tmp/studyclub.db' : path.join(serverRoot, 'data', 'studyclub.db')
const dbFilePath = process.env.DB_PATH
  ? path.resolve(serverRoot, process.env.DB_PATH)
  : defaultDbPath
fs.mkdirSync(path.dirname(dbFilePath), { recursive: true })

// Load sql.js with inline WASM (no external .wasm file resolution needed on Vercel)
const SQL = await initSqlJs()

let sqlDb = fs.existsSync(dbFilePath)
  ? new SQL.Database(fs.readFileSync(dbFilePath))
  : new SQL.Database()

function persistDb() {
  try {
    const data = sqlDb.export()
    fs.writeFileSync(dbFilePath, Buffer.from(data))
  } catch (err) {
    console.warn('[DB Persist Warning]', err.message)
  }
}

function normalizeParams(args) {
  if (args.length === 0) return []
  if (args.length === 1 && Array.isArray(args[0])) return args[0]
  return args.map(v => (v === undefined ? null : v))
}

export const db = {
  exec(sql) {
    sqlDb.run(sql)
    persistDb()
  },
  prepare(sql) {
    return {
      get(...args) {
        const stmt = sqlDb.prepare(sql)
        try {
          const params = normalizeParams(args)
          if (params.length > 0) stmt.bind(params)
          if (!stmt.step()) return undefined
          return stmt.getAsObject()
        } finally {
          stmt.free()
        }
      },
      all(...args) {
        const stmt = sqlDb.prepare(sql)
        const rows = []
        try {
          const params = normalizeParams(args)
          if (params.length > 0) stmt.bind(params)
          while (stmt.step()) {
            rows.push(stmt.getAsObject())
          }
          return rows
        } finally {
          stmt.free()
        }
      },
      run(...args) {
        const params = normalizeParams(args)
        sqlDb.run(sql, params)
        persistDb()
        return { changes: sqlDb.getRowsModified() }
      }
    }
  }
}

sqlDb.run('PRAGMA foreign_keys = ON;')

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      is_primary_admin INTEGER NOT NULL DEFAULT 0,
      major TEXT,
      department TEXT,
      avatar TEXT,
      avatar_ring TEXT,
      banner_style TEXT,
      subjects TEXT DEFAULT '[]',
      bio TEXT,
      streak INTEGER NOT NULL DEFAULT 1,
      total_hours REAL NOT NULL DEFAULT 0,
      pomodoros INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      xp INTEGER NOT NULL DEFAULT 150,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      suspension_reason TEXT,
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
    CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

    CREATE TABLE IF NOT EXISTS study_clubs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      join_code TEXT UNIQUE NOT NULL,
      owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      owner_name TEXT,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended', 'archived')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_clubs_join_code ON study_clubs(join_code);
    CREATE INDEX IF NOT EXISTS idx_clubs_status ON study_clubs(status);
    CREATE INDEX IF NOT EXISTS idx_clubs_created_at ON study_clubs(created_at);

    CREATE TABLE IF NOT EXISTS club_members (
      id TEXT PRIMARY KEY,
      club_id TEXT NOT NULL REFERENCES study_clubs(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'mod', 'member')),
      joined_at TEXT NOT NULL,
      UNIQUE(club_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_club_members_club_id ON club_members(club_id);
    CREATE INDEX IF NOT EXISTS idx_club_members_user_id ON club_members(user_id);

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      club_id TEXT REFERENCES study_clubs(id) ON DELETE SET NULL,
      club_name TEXT,
      title TEXT NOT NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'todo',
      priority TEXT NOT NULL DEFAULT 'medium',
      due_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      club_id TEXT REFERENCES study_clubs(id) ON DELETE SET NULL,
      club_name TEXT,
      type TEXT DEFAULT 'text',
      title TEXT,
      content TEXT,
      url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success')),
      target_audience TEXT NOT NULL DEFAULT 'All Users' CHECK (target_audience IN ('All Users', 'Students', 'Admins', 'Specific Study Club')),
      target_club_id TEXT REFERENCES study_clubs(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
      active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_by_username TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_announcements_status ON announcements(status);
    CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON announcements(created_at);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      performed_by TEXT,
      performed_by_id TEXT,
      target_user TEXT,
      target_resource TEXT,
      status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failed', 'warning')),
      description TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
    CREATE INDEX IF NOT EXISTS idx_audit_performed_by ON audit_logs(performed_by);
    CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);

    CREATE TABLE IF NOT EXISTS study_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      day_key TEXT NOT NULL CHECK (day_key IN ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')),
      hours REAL NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, day_key)
    );

    CREATE INDEX IF NOT EXISTS idx_study_sessions_user ON study_sessions(user_id);

    CREATE TABLE IF NOT EXISTS daily_activity (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      activity_date TEXT NOT NULL,
      study_minutes INTEGER NOT NULL DEFAULT 0,
      pomodoros INTEGER NOT NULL DEFAULT 0,
      tasks_completed INTEGER NOT NULL DEFAULT 0,
      ai_uses INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, activity_date)
    );

    CREATE INDEX IF NOT EXISTS idx_daily_activity_user_date ON daily_activity(user_id, activity_date);

    CREATE TABLE IF NOT EXISTS club_messages (
      id TEXT PRIMARY KEY,
      club_id TEXT NOT NULL REFERENCES study_clubs(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      sender_name TEXT NOT NULL,
      sender_avatar TEXT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_club_messages_club ON club_messages(club_id, created_at);

    CREATE TABLE IF NOT EXISTS club_resources (
      id TEXT PRIMARY KEY,
      club_id TEXT NOT NULL REFERENCES study_clubs(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      tag TEXT DEFAULT 'Note',
      added_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_club_resources_club ON club_resources(club_id, created_at);

    CREATE TABLE IF NOT EXISTS club_scratchpads (
      club_id TEXT PRIMARY KEY REFERENCES study_clubs(id) ON DELETE CASCADE,
      content TEXT NOT NULL DEFAULT '',
      updated_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS club_presence (
      club_id TEXT NOT NULL REFERENCES study_clubs(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mic_on INTEGER NOT NULL DEFAULT 0,
      cam_on INTEGER NOT NULL DEFAULT 0,
      hand_raised INTEGER NOT NULL DEFAULT 0,
      focus_tag TEXT NOT NULL DEFAULT 'Studying',
      snapshot TEXT,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (club_id, user_id)
    );
  `)

  seedInitialData()
  seedStudySessionsIfMissing()
  seedDailyActivityIfMissing()
}

function seedDailyActivityIfMissing() {
  const existing = db.prepare('SELECT COUNT(*) AS cnt FROM daily_activity').get().cnt
  if (existing > 0) return

  const now = new Date()
  const dateStr = (daysAgo) => new Date(now.getTime() - daysAgo * 86400000).toISOString().slice(0, 10)
  const insert = db.prepare(`
    INSERT OR IGNORE INTO daily_activity (
      id, user_id, activity_date, study_minutes, pomodoros, tasks_completed, ai_uses, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const presets = [
    { userId: 'usr-student-1', days: 7, mins: 90, poms: 3, tasks: 2, ai: 2 },
    { userId: 'usr-student-2', days: 5, mins: 75, poms: 2, tasks: 1, ai: 2 },
    { userId: 'usr-student-3', days: 3, mins: 60, poms: 2, tasks: 1, ai: 1 }
  ]

  for (const p of presets) {
    const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(p.userId)
    if (!userExists) continue
    for (let d = 0; d < p.days; d++) {
      const dt = dateStr(d)
      insert.run(`da-${p.userId}-${dt}`, p.userId, dt, p.mins, p.poms, p.tasks, p.ai, now.toISOString())
    }
  }
}

function seedStudySessionsIfMissing() {
  const existing = db.prepare('SELECT COUNT(*) AS cnt FROM study_sessions').get().cnt
  if (existing > 0) return

  const now = new Date().toISOString()
  const insertSession = db.prepare(`
    INSERT OR IGNORE INTO study_sessions (id, user_id, day_key, hours, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `)

  const studentPresets = {
    'usr-student-1': { Mon: 4.5, Tue: 6.0, Wed: 5.2, Thu: 7.5, Fri: 3.8, Sat: 6.5, Sun: 3.0 },
    'usr-student-2': { Mon: 3.0, Tue: 4.2, Wed: 6.8, Thu: 5.0, Fri: 7.2, Sat: 4.5, Sun: 2.5 },
    'usr-student-3': { Mon: 5.5, Tue: 3.5, Wed: 4.0, Thu: 4.8, Fri: 6.0, Sat: 7.0, Sun: 4.2 }
  }

  for (const [userId, days] of Object.entries(studentPresets)) {
    const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
    if (!userExists) continue
    for (const [dayKey, hours] of Object.entries(days)) {
      insertSession.run(`ss-${userId}-${dayKey}`, userId, dayKey, hours, now)
    }
  }
}

function seedInitialData() {
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt
  if (userCount > 0) return

  const now = new Date()
  const iso = (daysAgo = 0) => new Date(now.getTime() - daysAgo * 86400000).toISOString()

  const adminPass = bcrypt.hashSync('admin@2000', 10)
  const studentPass = bcrypt.hashSync('password123', 10)

  const insertUser = db.prepare(`
    INSERT INTO users (
      id, name, username, email, password_hash, role, is_primary_admin,
      major, department, avatar, bio, streak, total_hours, pomodoros,
      level, xp, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  insertUser.run(
    'usr-admin-1', 'Chief Admin', 'superadmin', 'admin@studyclub.edu', adminPass,
    'admin', 1, 'Platform Administration', 'Systems & Curriculum Operations',
    'https://api.dicebear.com/7.x/bottts/svg?seed=SuperAdminMaster',
    'Primary Platform Administrator with complete oversight of clubs, users, and moderation.',
    30, 120, 240, 10, 5000, 'active', iso(30), iso(0)
  )

  insertUser.run(
    'usr-student-1', 'Alex Rivera', 'alex_r', 'alex@example.com', studentPass,
    'student', 0, 'Computer Science & AI', 'Engineering',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    'Student passionate about Quantum Physics and AI systems.',
    14, 48.5, 116, 5, 1850, 'active', iso(14), iso(0)
  )

  insertUser.run(
    'usr-student-2', 'Sophia Chen', 'sophia_ai', 'sophia@example.com', studentPass,
    'student', 0, 'AI & Machine Learning Lab', 'Computer Science',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
    'Building neural networks, transformers, and computer vision models.',
    11, 42.0, 101, 4, 1420, 'active', iso(10), iso(0)
  )

  insertUser.run(
    'usr-student-3', 'Marcus Vance', 'marcus_med', 'marcus@example.com', studentPass,
    'student', 0, 'Pre-Med & BioChem', 'Life Sciences',
    'https://api.dicebear.com/7.x/bottts/svg?seed=MarcusVance',
    'MCAT preparation and biochemistry study lead.',
    7, 26.0, 62, 3, 980, 'active', iso(5), iso(0)
  )

  const insertClub = db.prepare(`
    INSERT INTO study_clubs (id, name, join_code, owner_id, owner_name, description, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  insertClub.run('club-1', 'Quantum Physics Guild', 'QUANTUM42', 'usr-student-1', 'Alex Rivera', 'Deep dive into Quantum Mechanics, Special Relativity, and Thermodynamics.', 'active', iso(7), iso(0))
  insertClub.run('club-2', 'AI & Machine Learning Lab', 'NEURAL2026', 'usr-student-2', 'Sophia Chen', 'Building neural networks, transformers, computer vision, and AI agents.', 'active', iso(14), iso(0))
  insertClub.run('club-3', 'Pre-Med Study Circle', 'ANATOMY101', 'usr-student-3', 'Marcus Vance', 'MCAT preparation, BioChem summary notes, and Medical Physiology reviews.', 'active', iso(3), iso(0))
  insertClub.run('club-4', 'Full-Stack Dev Hub', 'DEVHUB88', 'usr-admin-1', 'Chief Admin', 'Mastering React, Node.js, Systems Design, and collaborative code reviews.', 'active', iso(20), iso(0))

  const insertMember = db.prepare(`
    INSERT INTO club_members (id, club_id, user_id, role, joined_at) VALUES (?, ?, ?, ?, ?)
  `)
  insertMember.run('cm-1', 'club-1', 'usr-student-1', 'owner', iso(7))
  insertMember.run('cm-2', 'club-1', 'usr-student-2', 'member', iso(6))
  insertMember.run('cm-3', 'club-2', 'usr-student-2', 'owner', iso(14))
  insertMember.run('cm-4', 'club-2', 'usr-student-1', 'member', iso(12))
  insertMember.run('cm-5', 'club-3', 'usr-student-3', 'owner', iso(3))
  insertMember.run('cm-6', 'club-4', 'usr-admin-1', 'owner', iso(20))
  insertMember.run('cm-7', 'club-4', 'usr-student-1', 'member', iso(10))

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, user_id, club_id, club_name, title, is_completed, status, priority, due_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  insertTask.run('task-1', 'usr-student-1', 'club-1', 'Quantum Physics Guild', 'Finish Wave Mechanics & Schrödinger Equation Assignment', 0, 'in-progress', 'high', iso(-1).split('T')[0], iso(2), iso(0))
  insertTask.run('task-2', 'usr-student-2', 'club-2', 'AI & Machine Learning Lab', 'Implement Multi-Head Attention from scratch in PyTorch', 0, 'todo', 'high', iso(-2).split('T')[0], iso(2), iso(0))
  insertTask.run('task-3', 'usr-student-3', 'club-3', 'Pre-Med Study Circle', 'Complete 50 MCAT Practice Questions on Enzyme Kinetics', 1, 'completed', 'medium', iso(0).split('T')[0], iso(1), iso(0))
  insertTask.run('task-4', 'usr-student-1', 'club-4', 'Full-Stack Dev Hub', 'Review System Design architecture for real-time WebSockets', 0, 'todo', 'medium', iso(-3).split('T')[0], iso(1), iso(0))
  insertTask.run('task-5', 'usr-student-1', 'club-1', 'Quantum Physics Guild', 'Read Chapter 6: Quantum Tunneling & Infinite Potential Well', 1, 'completed', 'low', iso(2).split('T')[0], iso(3), iso(0))

  const insertNote = db.prepare(`
    INSERT INTO notes (id, user_id, club_id, club_name, type, title, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  insertNote.run('note-1', 'usr-student-1', 'club-1', 'Quantum Physics Guild', 'text', 'Quantum Mechanics — Key Axioms & Postulates', 'Wave function, Born Rule, Heisenberg Uncertainty Principle.', iso(1))
  insertNote.run('note-2', 'usr-student-2', 'club-2', 'AI & Machine Learning Lab', 'text', 'Transformer Architecture Breakdown', 'Scaled dot-product attention, multi-head attention, positional encoding.', iso(2))

  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, action, performed_by, performed_by_id, target_user, target_resource, status, description, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  insertAudit.run('log-1', 'System Initialized', 'system', null, null, 'database', 'success', 'SQLite database, security audit logging, and admin oversight initialized.', iso(1))
  insertAudit.run('log-2', 'Admin Pre-configured', 'system', null, 'superadmin', 'user:usr-admin-1', 'success', 'Primary Super Admin (@superadmin) initialized with full permissions.', iso(1))
}
