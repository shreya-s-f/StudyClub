import { db } from '../config/db.js'

function toDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function prevDateKey(dateKey) {
  const d = new Date(`${dateKey}T00:00:00.000Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

export function computeConsecutiveStreak(userId) {
  const rows = db.prepare(`
    SELECT activity_date
    FROM daily_activity
    WHERE user_id = ?
    ORDER BY activity_date DESC
  `).all(userId)

  if (!rows.length) return 1

  const dateSet = new Set(rows.map(r => r.activity_date))
  const today = toDateKey(new Date())
  const yesterday = prevDateKey(today)

  let cursor = dateSet.has(today) ? today : (dateSet.has(yesterday) ? yesterday : null)
  if (!cursor) return 0

  let streak = 0
  while (cursor && dateSet.has(cursor)) {
    streak += 1
    cursor = prevDateKey(cursor)
  }
  return streak
}

export function recordDailyActivity(userId, { studyMinutes = 0, pomodoros = 0, tasksCompleted = 0, aiUses = 0 } = {}) {
  if (!userId) return { streak: 1 }
  const today = toDateKey(new Date())
  const now = new Date().toISOString()

  const existing = db.prepare(`
    SELECT id, study_minutes, pomodoros, tasks_completed, ai_uses
    FROM daily_activity
    WHERE user_id = ? AND activity_date = ?
  `).get(userId, today)

  if (existing) {
    db.prepare(`
      UPDATE daily_activity
      SET study_minutes = study_minutes + ?,
          pomodoros = pomodoros + ?,
          tasks_completed = tasks_completed + ?,
          ai_uses = ai_uses + ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      Math.max(0, Math.round(studyMinutes)),
      Math.max(0, Math.round(pomodoros)),
      Math.max(0, Math.round(tasksCompleted)),
      Math.max(0, Math.round(aiUses)),
      now,
      existing.id
    )
  } else {
    db.prepare(`
      INSERT INTO daily_activity (
        id, user_id, activity_date, study_minutes, pomodoros, tasks_completed, ai_uses, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `da-${userId}-${today}`,
      userId,
      today,
      Math.max(0, Math.round(studyMinutes)),
      Math.max(0, Math.round(pomodoros)),
      Math.max(0, Math.round(tasksCompleted)),
      Math.max(0, Math.round(aiUses)),
      now
    )
  }

  const streak = Math.max(1, computeConsecutiveStreak(userId))
  const userRow = db.prepare('SELECT xp FROM users WHERE id = ?').get(userId)
  const level = Math.max(1, Math.floor((Number(userRow?.xp) || 0) / 500) + 1)

  db.prepare(`
    UPDATE users
    SET streak = ?, level = ?, updated_at = ?
    WHERE id = ?
  `).run(streak, level, now, userId)

  return { streak, level }
}

export function getUserAchievementsPayload(userId) {
  const user = db.prepare('SELECT streak, pomodoros, total_hours, level, xp FROM users WHERE id = ?').get(userId) || {}
  const aiRow = db.prepare('SELECT COALESCE(SUM(ai_uses), 0) AS total_ai, COUNT(*) AS active_days FROM daily_activity WHERE user_id = ?').get(userId)
  const clubRow = db.prepare('SELECT COUNT(*) AS cnt FROM club_members WHERE user_id = ?').get(userId)
  const taskRow = db.prepare('SELECT COUNT(*) AS cnt FROM tasks WHERE user_id = ? AND is_completed = 1').get(userId)

  const streak = Number(user.streak || 0)
  const pomodoros = Number(user.pomodoros || 0)
  const aiUses = Number(aiRow?.total_ai || 0)
  const clubsCount = Number(clubRow?.cnt || 0)
  const completedTasks = Number(taskRow?.cnt || 0)

  const badges = [
    {
      id: 'badge-1',
      title: '7-Day Focus Streak',
      desc: 'Maintain active study sessions for 7 consecutive days',
      unlocked: streak >= 7,
      progress: Math.min(100, Math.round((streak / 7) * 100)),
      current: streak,
      target: 7
    },
    {
      id: 'badge-2',
      title: 'Pomodoro Master',
      desc: 'Complete 50+ timed focus pomodoro cycles',
      unlocked: pomodoros >= 50,
      progress: Math.min(100, Math.round((pomodoros / 50) * 100)),
      current: pomodoros,
      target: 50
    },
    {
      id: 'badge-3',
      title: 'AI Scholar',
      desc: 'Use AI Tutor, flashcards, quizzes, or study tools 10+ times',
      unlocked: aiUses >= 10,
      progress: Math.min(100, Math.round((aiUses / 10) * 100)),
      current: aiUses,
      target: 10
    },
    {
      id: 'badge-4',
      title: 'Club Pioneer',
      desc: 'Join or found a study club and participate in study rooms',
      unlocked: clubsCount >= 1,
      progress: clubsCount >= 1 ? 100 : 0,
      current: clubsCount,
      target: 1
    },
    {
      id: 'badge-5',
      title: 'Task Conqueror',
      desc: 'Complete 25+ study assignments & project milestones',
      unlocked: completedTasks >= 25,
      progress: Math.min(100, Math.round((completedTasks / 25) * 100)),
      current: completedTasks,
      target: 25
    }
  ]

  return {
    stats: {
      streak,
      pomodoros,
      aiUses,
      clubsCount,
      completedTasks,
      activeDays: Number(aiRow?.active_days || 0)
    },
    badges
  }
}
