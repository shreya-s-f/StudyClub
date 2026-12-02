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
  ShieldCheck,
  Megaphone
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
  const { user, announcements = [] } = useAuth()
  const { formattedTime, isRunning, toggleTimer, resetTimer, mode, switchMode, soundTrack, setSoundTrack } = usePomodoro()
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

  useEffect(() => {
    loadData()
    const timer = setInterval(() => {
      setTimePeriod(getTimePeriod())
      setQuoteIndex((prev) => prev + 1)
    }, 12000)
    return () => clearInterval(timer)
  }, [])

  const loadData = async () => {
    try {
      const taskList = await db.getTasks()
      const noteList = await db.getNotes()
      const fcList = await db.getFlashcards()
      setTasks(taskList)
      setNotes(noteList)
      setFlashcards(fcList)
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggleTask = async (id, currentCompleted) => {
    await db.updateTask(id, { is_completed: !currentCompleted, status: !currentCompleted ? 'completed' : 'todo' })
    setTasks(prev => prev.map(t => t.id === id ? { ...t, is_completed: !currentCompleted, status: !currentCompleted ? 'completed' : 'todo' } : t))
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

      {/* ── PLATFORM ANNOUNCEMENTS BANNER ── */}
      {announcements.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {announcements.slice(0, 2).map((ann) => (
            <div
              key={ann.id}
              className="card"
              style={{
                padding: '0.9rem 1.25rem',
                background: ann.type === 'warning'
                  ? 'rgba(245, 158, 11, 0.1)'
                  : ann.type === 'success'
                    ? 'var(--accent-2-soft)'
                    : 'var(--accent-soft)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap'
              }}
            >
              <Megaphone size={18} color={ann.type === 'warning' ? '#D97706' : 'var(--accent)'} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {ann.title}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {ann.message}
                </div>
              </div>
              <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>
                {ann.targetAudience || 'All Users'}
              </span>
            </div>
          ))}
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
              <span className="badge badge-pink"><Flame size={14} /> {user?.streak || 7} DAY STREAK</span>
              <span className="badge badge-blue">LVL {user?.level || 5} SCHOLAR</span>
              <span className="badge badge-purple">🎯 Daily Goal: 78%</span>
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
                  strokeDashoffset={138.2 * (1 - 0.78)}
                  transform="rotate(-90 27 27)"
                />
                <defs>
                  <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
                <text x="27" y="31" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">78%</text>
              </svg>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>Daily Focus Goal</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>2.5h / 3.2h today</div>
              </div>
            </div>

            {/* Level & XP Progress Card */}
            <div style={{ background: 'var(--bg-card-solid)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', minWidth: 230 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', fontWeight: 700, marginBottom: 6 }}>
                <span>Progress to Lvl {(user?.level || 5) + 1}</span>
                <span style={{ color: 'var(--accent)' }}>{user?.xp || 3650} / 5000 XP</span>
              </div>
              <div style={{ height: 8, background: 'var(--bg-secondary)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ width: `${((user?.xp || 3650) / 5000) * 100}%`, height: '100%', background: 'var(--gradient-brand)', borderRadius: 99 }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Award size={13} color="var(--accent-2)" /> Complete 1 more Pomodoro to gain +50 XP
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
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{user?.totalHours || 36.5}h</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-2)', marginTop: 4 }}>+2.5h tracked today</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Pomodoros</span>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-2-soft)', color: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckCircle2 size={18} /></div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{user?.pomodoros || 88}</div>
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
        <button type="button" onClick={() => switchMode('work')} className="btn btn-primary">
          <Play size={16} /> Start 25m Focus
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
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 4 }}>Weekly Study Hours</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Daily focus tracking (Mon — Sun)</p>

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 140, padding: '0 10px' }}>
              {[
                { day: 'Mon', hours: 4.5 },
                { day: 'Tue', hours: 6.0 },
                { day: 'Wed', hours: 5.2 },
                { day: 'Thu', hours: 7.5 },
                { day: 'Fri', hours: 3.8 },
                { day: 'Sat', hours: 6.5 },
                { day: 'Sun', hours: 3.0 }
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{item.hours}h</div>
                  <div style={{
                    width: 24,
                    height: `${(item.hours / 8) * 100}px`,
                    background: idx === 3 ? 'var(--accent)' : 'var(--accent-2)',
                    borderRadius: '6px 6px 0 0',
                    transition: 'all 0.3s ease'
                  }} />
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.day}</div>
                </div>
              ))}
            </div>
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
