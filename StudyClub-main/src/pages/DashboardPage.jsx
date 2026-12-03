import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Flame,
  Clock,
  CheckCircle2,
  Users,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Plus,
  ArrowRight,
  BookOpen,
  Calendar,
  Volume2,
  CheckSquare,
  Award,
  ShieldCheck
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { usePomodoro } from '../contexts/PomodoroContext'
import { useClub } from '../contexts/ClubContext'
import { db } from '../services/db'
import toast from 'react-hot-toast'

const TIME_QUOTES = {
  morning: [
    { text: 'Every morning brings a blank page—write a chapter your future self will thank you for.', author: 'Morning Inspiration' },
    { text: 'Win the morning, win the day. One focused hour now saves three hours later.', author: 'StudyClub Wisdom' },
    { text: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma' },
    { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' }
  ],
  afternoon: [
    { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
    { text: 'Focus is a muscle. The more you practice, the stronger it gets.', author: 'Cal Newport' },
    { text: 'Push through the midday slump—consistency turns effort into mastery.', author: 'StudyClub Wisdom' },
    { text: 'Energy and persistence conquer all things.', author: 'Benjamin Franklin' }
  ],
  evening: [
    { text: 'Review what you learned today; tonight’s calm focus builds tomorrow’s confidence.', author: 'Evening Reflection' },
    { text: 'Your future is created by what you do today, not tomorrow.', author: 'Robert Kiyosaki' },
    { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
    { text: 'Great achievements are born from steady evening discipline.', author: 'StudyClub Wisdom' }
  ],
  night: [
    { text: 'The quiet hours belong to dreamers who turn late-night effort into brilliance.', author: 'Night Owl Focus' },
    { text: 'Believe you can and you’re halfway there.', author: 'Theodore Roosevelt' },
    { text: 'Dream big, study smart, and rest well—every step forward counts.', author: 'StudyClub Wisdom' },
    { text: 'Stars can’t shine without darkness—keep going, you’re closer than you think.', author: 'StudyClub Wisdom' }
  ]
}

function getTimePeriod() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return { key: 'morning', greeting: 'Good Morning', emoji: '☀️' }
  if (hour >= 12 && hour < 17) return { key: 'afternoon', greeting: 'Good Afternoon', emoji: '🌤️' }
  if (hour >= 17 && hour < 21) return { key: 'evening', greeting: 'Good Evening', emoji: '🌆' }
  return { key: 'night', greeting: 'Happy Late Study', emoji: '🌙' }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { formattedTime, isRunning, toggleTimer, resetTimer, mode, startFocusSession, soundTrack, setSoundTrack } = usePomodoro()
  const { clubs, setActiveClub } = useClub()
  const navigate = useNavigate()

  const [tasks, setTasks] = useState([])
  const [notes, setNotes] = useState([])
  const [flashcards, setFlashcards] = useState([])
  const [quickCardIndex, setQuickCardIndex] = useState(0)
  const [quickCardFlipped, setQuickCardFlipped] = useState(false)
  const [timePeriod, setTimePeriod] = useState(() => getTimePeriod())
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * 4))
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('medium')
  const [weeklyStudy, setWeeklyStudy] = useState({
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({ day, hours: 0 })),
    totalHours: 0,
    peakDay: null
  })
  const [showLogHours, setShowLogHours] = useState(false)
  const [logDay, setLogDay] = useState(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return days[new Date().getDay()]
  })
  const [logHoursValue, setLogHoursValue] = useState('1')
  const [loggingHours, setLoggingHours] = useState(false)

  useEffect(() => {
    loadData()
    const onStudyUpdated = () => {
      db.getWeeklyStudyHours(user?.id).then(setWeeklyStudy).catch(() => {})
    }
    window.addEventListener('studyclub:study-updated', onStudyUpdated)
    const timer = setInterval(() => {
      setTimePeriod(getTimePeriod())
      setQuoteIndex((prev) => prev + 1)
    }, 12000)
    return () => {
      window.removeEventListener('studyclub:study-updated', onStudyUpdated)
      clearInterval(timer)
    }
  }, [user?.id])

  const loadData = async () => {
    try {
      const [taskList, noteList, fcList, weekly] = await Promise.all([
        db.getTasks(),
        db.getNotes(),
        db.getFlashcards(),
        db.getWeeklyStudyHours(user?.id)
      ])
      setTasks(taskList)
      setNotes(noteList)
      setFlashcards(fcList)
      if (weekly?.days) setWeeklyStudy(weekly)
    } catch (err) {
      console.error(err)
    }
  }

  const handleLogStudyHours = async (e) => {
    e.preventDefault()
    const hrs = Number(logHoursValue)
    if (!Number.isFinite(hrs) || hrs <= 0 || hrs > 16) {
      toast.error('Enter hours between 0.1 and 16')
      return
    }
    setLoggingHours(true)
    try {
      const updated = await db.logStudyHours({ day: logDay, hours: hrs, userId: user?.id })
      if (updated?.days) setWeeklyStudy(updated)
      window.dispatchEvent(new CustomEvent('studyclub:study-updated'))
      setShowLogHours(false)
      toast.success(`Logged +${hrs}h for ${logDay}!`)
    } catch (err) {
      toast.error(err.message || 'Unable to log study hours')
    } finally {
      setLoggingHours(false)
    }
  }

  const handleToggleTask = async (id, currentCompleted) => {
    await db.updateTask(id, { is_completed: !currentCompleted, status: !currentCompleted ? 'completed' : 'todo' })
    setTasks(prev => prev.map(t => t.id === id ? { ...t, is_completed: !currentCompleted, status: !currentCompleted ? 'completed' : 'todo' } : t))
    if (!currentCompleted) {
      window.dispatchEvent(new CustomEvent('studyclub:study-updated'))
    }
    toast.success(!currentCompleted ? 'Task completed! Great job 🎉' : 'Task restored to list')
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    const created = await db.createTask({
      title: newTaskTitle,
      priority: newTaskPriority,
      due_date: new Date().toISOString().split('T')[0]
    })
    setTasks(prev => [created, ...prev])
    setNewTaskTitle('')
    setShowTaskModal(false)
    toast.success('Task created successfully!')
  }

  const pendingTasks = tasks.filter(t => !t.is_completed)
  const todayKey = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
  const todayHours = Number((weeklyStudy.days.find(d => d.day === todayKey)?.hours ?? 0).toFixed(2))
  const dailyGoalTarget = 3.0
  const dailyGoalPct = Math.min(100, Math.round((todayHours / dailyGoalTarget) * 100))
  const currentXp = Number(user?.xp ?? 0)
  const currentLevel = Number(user?.level ?? 1)
  const xpInLevel = currentXp % 500
  const xpPct = Math.min(100, Math.round((xpInLevel / 500) * 100))
  const totalFocusHours = Number(user?.totalHours ?? weeklyStudy.totalHours ?? 0)
  const completedPomodoros = Number(user?.pomodoros ?? 0)

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      {/* ── ADMIN CALLOUT BANNER ── */}
      {user?.role === 'admin' && (
        <div
          className="card"
          style={{
            padding: '1rem 1.5rem',
            background: 'linear-gradient(135deg, rgba(255, 77, 77, 0.1) 0%, rgba(232, 82, 26, 0.08) 100%)',
            border: '1px solid rgba(255, 77, 77, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: '#FF4D4D', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Administrator Console Active</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Logged in with unique handle <strong>@{user?.username || 'admin'}</strong>. Manage users, clubs, announcements, and system logs.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="btn btn-primary"
            style={{ background: '#FF4D4D', fontSize: '0.85rem', padding: '8px 16px' }}
          >
            Launch Admin Portal <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* ── HERO BANNER ── */}
      <div className="card" style={{
        padding: '2rem',
        background: 'var(--gradient-soft)',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
              <span className="badge badge-pink"><Flame size={14} /> {Number(user?.streak ?? 1)} DAY STREAK</span>
              <span className="badge badge-blue">LVL {currentLevel} SCHOLAR</span>
              <span className="badge badge-purple">🎯 Daily Goal: {dailyGoalPct}%</span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: 12, letterSpacing: '-0.03em' }}>
              {timePeriod.greeting}, <span className="gradient-text">{user?.name || 'Student'}</span>! {timePeriod.emoji}
            </h1>
            {(() => {
              const pool = TIME_QUOTES[timePeriod.key] || TIME_QUOTES.morning
              const currentQuote = pool[quoteIndex % pool.length]
              return (
                <p
                  className="font-quote"
                  style={{
                    color: 'var(--text-secondary)',
                    fontStyle: 'italic',
                    fontSize: '1.12rem',
                    fontWeight: 600,
                    lineHeight: 1.55,
                    maxWidth: 660,
                    margin: 0
                  }}
                >
                  “{currentQuote.text}” <span style={{ fontStyle: 'normal', fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-body)' }}>— {currentQuote.author}</span>
                </p>
              )
            })()}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            {/* Daily Study Goal SVG Ring */}
            <div style={{ background: 'var(--bg-card-solid)', padding: '0.9rem 1.15rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-blue)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <svg width="54" height="54" viewBox="0 0 54 54">
                <circle cx="27" cy="27" r="22" fill="none" stroke="var(--accent-2-soft)" strokeWidth="5" />
                <circle
                  cx="27"
                  cy="27"
                  r="22"
                  fill="none"
                  stroke="url(#goalGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="138.2"
                  strokeDashoffset={138.2 * (1 - dailyGoalPct / 100)}
                  transform="rotate(-90 27 27)"
                />
                <defs>
                  <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
                <text x="27" y="31" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">{dailyGoalPct}%</text>
              </svg>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>Daily Focus Goal</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{todayHours}h / {dailyGoalTarget}h today</div>
              </div>
            </div>

            {/* Level & XP Progress Card */}
            <div style={{ background: 'var(--bg-card-solid)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', minWidth: 230 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', fontWeight: 700, marginBottom: 6 }}>
                <span>Progress to Lvl {currentLevel + 1}</span>
                <span style={{ color: 'var(--accent)' }}>{xpInLevel} / 500 XP</span>
              </div>
              <div style={{ height: 8, background: 'var(--bg-secondary)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ width: `${xpPct}%`, height: '100%', background: 'var(--gradient-brand)', borderRadius: 99 }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Award size={13} color="var(--accent-2)" /> Total {currentXp} XP • +25 XP per Pomodoro
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── METRICS OVERVIEW CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Focus Hours</span>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Clock size={18} /></div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{totalFocusHours}h</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-2)', marginTop: 4 }}>+{todayHours}h tracked today</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Pomodoros</span>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-2-soft)', color: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckCircle2 size={18} /></div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{completedPomodoros}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Completed focus cycles</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Tasks Due</span>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-3-soft)', color: 'var(--accent-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckSquare size={18} /></div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{pendingTasks.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: 4 }}>{pendingTasks.filter(t => t.priority === 'high').length} high priority</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Study Clubs</span>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={18} /></div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{clubs.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Active memberships</div>
        </div>
      </div>

      {/* ── QUICK ACTIONS BAR ── */}
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
        <button type="button" onClick={startFocusSession} className="btn btn-primary">
          <Play size={16} /> {isRunning && mode === 'work' ? 'Focus Running...' : 'Start 25m Focus'}
        </button>
        <button type="button" onClick={() => setShowTaskModal(true)} className="btn btn-secondary">
          <Plus size={16} /> Add Task
        </button>
        <button type="button" onClick={() => navigate('/ai')} className="btn btn-secondary">
          <Sparkles size={16} color="var(--accent-3)" /> Ask AI Assistant
        </button>
        <button type="button" onClick={() => navigate('/clubs')} className="btn btn-secondary">
          <Users size={16} /> Join Study Club
        </button>
        <button type="button" onClick={() => navigate('/guide')} className="btn btn-secondary">
          <BookOpen size={16} color="var(--accent)" /> Project Guide
        </button>
      </div>

      {/* ── PROJECT GUIDE DISCOVERY CARD ── */}
      <div
        className="card"
        style={{
          padding: '1.25rem 1.75rem',
          background: 'linear-gradient(135deg, rgba(74, 58, 255, 0.06) 0%, rgba(232, 82, 26, 0.06) 100%)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent-3-soft)', color: 'var(--accent-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Want to understand how StudyClub works?</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Read the complete 7-module project walkthrough written in simple, friendly English.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/guide')}
          className="btn btn-secondary"
          style={{ fontSize: '0.825rem', padding: '8px 16px' }}
        >
          Explore Project Guide <ArrowRight size={14} />
        </button>
      </div>

      {/* ── MAIN CONTENT GRID ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem' }} className="dashboard-grid">
        {/* Left Column: Tasks & Planner Preview */}
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Today's Tasks */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Today's Tasks & Assignments</h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Track and check off your study goals</p>
              </div>
              <button type="button" onClick={() => navigate('/planner')} className="btn btn-ghost" style={{ fontSize: '0.8125rem' }}>
                View Planner <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {tasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    background: 'var(--bg-primary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={task.is_completed}
                    onChange={() => handleToggleTask(task.id, task.is_completed)}
                    style={{ width: 18, height: 18, accentColor: 'var(--accent)', cursor: 'pointer' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      textDecoration: task.is_completed ? 'line-through' : 'none',
                      color: task.is_completed ? 'var(--text-muted)' : 'var(--text-primary)'
                    }}>
                      {task.title}
                    </div>
                    {task.club_name && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {task.club_name} • Due {task.due_date}
                      </div>
                    )}
                  </div>
                  <span className={`badge ${task.priority === 'high' ? 'badge-accent' : 'badge-green'}`}>
                    {task.priority || 'medium'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Focus Analytics Visualizer Chart */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: showLogHours ? '1rem' : '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Weekly Study Hours</h3>
                  <span className="badge badge-blue" style={{ fontSize: '0.72rem' }}>
                    {weeklyStudy.totalHours}h total
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                  {user?.name ? `${user.name.split(' ')[0]}'s daily focus tracking (Mon — Sun)` : 'Daily focus tracking (Mon — Sun)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogHours(prev => !prev)}
                className="btn btn-secondary"
                style={{ fontSize: '0.78rem', padding: '6px 12px' }}
              >
                <Plus size={14} /> {showLogHours ? 'Close' : 'Log Hours'}
              </button>
            </div>

            {showLogHours && (
              <form
                onSubmit={handleLogStudyHours}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                  padding: '0.75rem',
                  marginBottom: '1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                <select
                  className="input"
                  value={logDay}
                  onChange={(e) => setLogDay(e.target.value)}
                  style={{ width: 'auto', minWidth: 92, padding: '6px 10px', fontSize: '0.82rem' }}
                >
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.25"
                  min="0.1"
                  max="16"
                  className="input"
                  value={logHoursValue}
                  onChange={(e) => setLogHoursValue(e.target.value)}
                  placeholder="Hours"
                  style={{ width: 95, padding: '6px 10px', fontSize: '0.82rem' }}
                />
                <button
                  type="submit"
                  disabled={loggingHours}
                  className="btn btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                >
                  {loggingHours ? 'Saving...' : 'Add Hours'}
                </button>
              </form>
            )}

            {(() => {
              const maxScale = Math.max(4, ...weeklyStudy.days.map(d => d.hours))
              return (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                    alignItems: 'end',
                    gap: 'clamp(6px, 2vw, 14px)',
                    height: 155,
                    padding: '8px 4px 0'
                  }}
                >
                  {weeklyStudy.days.map((item) => {
                    const isPeak = weeklyStudy.peakDay === item.day && item.hours > 0
                    const barHeight = item.hours > 0 ? Math.max(12, Math.round((item.hours / maxScale) * 105)) : 6
                    return (
                      <div
                        key={item.day}
                        title={`${item.day}: ${item.hours}h`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: 6,
                          height: '100%'
                        }}
                      >
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: isPeak ? 'var(--accent)' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {item.hours}h
                        </div>
                        <div
                          style={{
                            width: 'min(26px, 78%)',
                            height: `${barHeight}px`,
                            background: item.hours === 0
                              ? 'var(--border)'
                              : (isPeak ? 'var(--accent)' : 'var(--accent-2)'),
                            borderRadius: '8px 8px 3px 3px',
                            transition: 'height 0.35s ease, background 0.25s ease'
                          }}
                        />
                        <div style={{ fontSize: '0.75rem', color: isPeak ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: isPeak ? 700 : 600 }}>
                          {item.day}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </div>
        </div>

        {/* Right Column: Live Focus Controller & Recent Notes */}
        <div style={{ display: 'grid', gap: '1.5rem', alignContent: 'start' }}>
          {/* Live Focus Controller */}
          <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Focus Pomodoro</h3>
              <span className="badge badge-accent">{mode.toUpperCase()}</span>
            </div>

            <div style={{ textAlign: 'center', margin: '1.25rem 0' }}>
              <div style={{ fontSize: '3rem', fontFamily: 'monospace', fontWeight: 800, letterSpacing: '-1px' }}>
                {formattedTime}
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {isRunning ? '🔥 Stay focused in the zone...' : 'Click Start to begin session'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: '1.25rem' }}>
              <button type="button" onClick={toggleTimer} className="btn btn-primary" style={{ flex: 1 }}>
                {isRunning ? <Pause size={16} /> : <Play size={16} />}
                {isRunning ? 'Pause' : 'Start Focus'}
              </button>
              <button type="button" onClick={resetTimer} className="btn btn-secondary">
                <RotateCcw size={16} />
              </button>
            </div>

            {/* Ambient Audio Player */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                <Volume2 size={14} /> Ambient Background Audio
              </div>
              <select
                className="input"
                value={soundTrack}
                onChange={(e) => setSoundTrack(e.target.value)}
                style={{ fontSize: '0.8125rem' }}
              >
                <option value="none">Off (Silence)</option>
                <option value="rain">🌧️ Gentle Rain Waves</option>
                <option value="lofi">🎧 Chill Lo-Fi Beats</option>
                <option value="coffee">☕ Cafe Ambience</option>
              </select>
            </div>
          </div>

          {/* Shortcuts to Recent Notes */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Study Notes</h3>
              <button type="button" onClick={() => navigate('/planner')} className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                View All
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {notes.slice(0, 3).map((note) => (
                <div key={note.id} style={{ padding: 10, background: 'var(--bg-primary)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>{note.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{note.tags?.join(' • ')}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Active Recall Flashcard Widget */}
          <div className="card" style={{ padding: '1.5rem', background: 'var(--gradient-soft)', border: '1px solid var(--border-blue)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>⚡ Quick Active Recall</h3>
              <button type="button" onClick={() => navigate('/ai')} className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                AI Deck
              </button>
            </div>
            {flashcards.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  onClick={() => setQuickCardFlipped(!quickCardFlipped)}
                  style={{
                    padding: '1.15rem',
                    borderRadius: 14,
                    background: 'var(--bg-card-solid)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    minHeight: 110,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <span className="badge badge-pink" style={{ alignSelf: 'center', marginBottom: 8, fontSize: '0.68rem' }}>
                    {quickCardFlipped ? 'ANSWER (Click to flip)' : 'QUESTION (Click to reveal)'}
                  </span>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {quickCardFlipped
                      ? flashcards[quickCardIndex % flashcards.length].back
                      : flashcards[quickCardIndex % flashcards.length].front}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>Card {(quickCardIndex % flashcards.length) + 1} of {flashcards.length}</span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '5px 12px', fontSize: '0.75rem' }}
                    onClick={() => {
                      setQuickCardFlipped(false)
                      setQuickCardIndex((i) => i + 1)
                    }}
                  >
                    Next Card →
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                Generate your first AI flashcard deck in the AI Assistant tab!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── CREATE TASK MODAL ── */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Add New Task</h3>
            <form onSubmit={handleCreateTask} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Task Title / Description</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Read Quantum Physics Chapter 4"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Priority Level</label>
                <select
                  className="input"
                  value={newTaskPriority}
                  onChange={e => setNewTaskPriority(e.target.value)}
                >
                  <option value="high">High Priority 🔴</option>
                  <option value="medium">Medium Priority 🟡</option>
                  <option value="low">Low Priority 🟢</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="button" onClick={() => setShowTaskModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
