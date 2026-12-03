import { useEffect, useState } from 'react'
import { Trophy, Flame, Clock, Brain, Users, CheckSquare, X, ShieldCheck } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../services/db'

const BADGE_META = {
  'badge-1': { icon: Flame, color: '#FF6B35' },
  'badge-2': { icon: Clock, color: '#2D6A4F' },
  'badge-3': { icon: Brain, color: '#4A3AFF' },
  'badge-4': { icon: Users, color: '#E8521A' },
  'badge-5': { icon: CheckSquare, color: '#10B981' }
}

export default function BadgesModal({ isOpen, onClose }) {
  const { user } = useAuth()
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    db.getAchievements()
      .then((res) => {
        if (res?.badges) setData(res)
      })
      .catch(() => {})
  }, [isOpen, user?.streak, user?.pomodoros, user?.xp])

  if (!isOpen) return null

  const fallbackStreak = Number(user?.streak ?? 0)
  const fallbackPomodoros = Number(user?.pomodoros ?? 0)
  const badges = data?.badges || [
    {
      id: 'badge-1',
      title: '7-Day Focus Streak',
      desc: 'Maintain active study sessions for 7 consecutive days',
      unlocked: fallbackStreak >= 7,
      progress: Math.min(100, Math.round((fallbackStreak / 7) * 100)),
      current: fallbackStreak,
      target: 7
    },
    {
      id: 'badge-2',
      title: 'Pomodoro Master',
      desc: 'Complete 50+ timed focus pomodoro cycles',
      unlocked: fallbackPomodoros >= 50,
      progress: Math.min(100, Math.round((fallbackPomodoros / 50) * 100)),
      current: fallbackPomodoros,
      target: 50
    },
    {
      id: 'badge-3',
      title: 'AI Scholar',
      desc: 'Use AI Tutor, flashcards, quizzes, or study tools 10+ times',
      unlocked: false,
      progress: 0,
      current: 0,
      target: 10
    },
    {
      id: 'badge-4',
      title: 'Club Pioneer',
      desc: 'Join or found a study club and participate in study rooms',
      unlocked: false,
      progress: 0,
      current: 0,
      target: 1
    },
    {
      id: 'badge-5',
      title: 'Task Conqueror',
      desc: 'Complete 25+ study assignments & project milestones',
      unlocked: false,
      progress: 0,
      current: 0,
      target: 25
    }
  ]

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 580 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Student Achievements & Badges</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Real-time milestones • {data?.stats?.activeDays ?? 1} active study {(data?.stats?.activeDays ?? 1) === 1 ? 'day' : 'days'}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ display: 'grid', gap: 12, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
          {badges.map((b) => {
            const meta = BADGE_META[b.id] || { icon: Trophy, color: '#EC4899' }
            const Icon = meta.icon
            return (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 16px',
                  background: b.unlocked ? 'var(--bg-primary)' : 'var(--bg-secondary)',
                  border: '1px solid ' + (b.unlocked ? 'var(--border)' : 'var(--border-strong)'),
                  borderRadius: 'var(--radius-md)',
                  opacity: b.unlocked ? 1 : 0.72
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: b.unlocked ? meta.color : '#6B6760',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: b.unlocked ? 'var(--shadow-sm)' : 'none',
                  flexShrink: 0
                }}>
                  <Icon size={22} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{b.title}</div>
                    {b.unlocked ? (
                      <span className="badge badge-green" style={{ fontSize: '0.7rem' }}><ShieldCheck size={12} /> UNLOCKED</span>
                    ) : (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {b.current}/{b.target} ({b.progress}%)
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78125rem', color: 'var(--text-secondary)', marginTop: 2 }}>{b.desc}</div>

                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 99, marginTop: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${b.progress}%`, height: '100%', background: meta.color, borderRadius: 99, transition: 'width 0.3s ease' }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
