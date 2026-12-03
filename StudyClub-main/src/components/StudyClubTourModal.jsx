import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Clock,
  Sparkles,
  CalendarCheck,
  ArrowRight,
  ArrowLeft,
  X,
  Compass
} from 'lucide-react'

const TOUR_STEPS = [
  {
    id: 'dashboard',
    title: 'Your Study Dashboard',
    subtitle: 'Track focus hours, streaks, tasks & weekly progress',
    icon: LayoutDashboard,
    color: '#EC4899',
    route: '/dashboard',
    points: [
      'See your daily streak, Scholar Level, XP, and daily focus goal at a glance.',
      'Check off today’s tasks and review quick flashcards right from the home screen.',
      'Track your Monday–Sunday study hours in the live Weekly Study Hours chart.'
    ]
  },
  {
    id: 'clubs',
    title: 'Collaborative Study Clubs',
    subtitle: 'Study live with classmates in virtual rooms',
    icon: Users,
    color: '#0EA5E9',
    route: '/clubs',
    points: [
      'Create a new study club or join one using a club code.',
      'Turn on your camera, mic, hand-raise, and focus status in the Virtual Study Room.',
      'Use persistent Group Chat, Shared Scratchpad, Resources, and Club Leaderboard.'
    ]
  },
  {
    id: 'pomodoro',
    title: 'Pomodoro Timer & Ambient Audio',
    subtitle: 'Stay focused across every page',
    icon: Clock,
    color: '#6366F1',
    route: '/dashboard',
    points: [
      'Start a 25-minute focus session from the top bar or the "Start 25m Focus" button.',
      'Play built-in Gentle Rain, Chill Lo-Fi Beats, or Cafe Ambience while you study.',
      'Completed sessions automatically update your Focus Hours, XP, and Weekly Chart.'
    ]
  },
  {
    id: 'ai',
    title: 'AI Study Toolkit',
    subtitle: 'Tutor chat, flashcards, quizzes & file/link analysis',
    icon: Sparkles,
    color: '#8B5CF6',
    route: '/ai',
    points: [
      'Ask StudyBot questions or generate 3D flipping flashcards and 5-question quizzes.',
      'Upload a PDF, Word Doc, Photo, or paste a YouTube/Website link to summarize & ask questions.',
      'Build a day-by-day Exam Study Roadmap tailored to your subject and exam date.'
    ]
  },
  {
    id: 'planner',
    title: 'Planner, Calendar & Badges',
    subtitle: 'Stay organized and earn study milestones',
    icon: CalendarCheck,
    color: '#10B981',
    route: '/planner',
    points: [
      'Organize homework in the 3-column Kanban board (To Do, In Progress, Done).',
      'Track upcoming exams and deadlines on the Study Calendar.',
      'Keep your daily streak alive to unlock Student Achievements & Badges!'
    ]
  }
]

export default function StudyClubTourModal({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0)
  const navigate = useNavigate()

  if (!isOpen) return null

  const step = TOUR_STEPS[stepIndex]
  const Icon = step.icon
  const isLast = stepIndex === TOUR_STEPS.length - 1

  const handleClose = () => {
    setStepIndex(0)
    onClose()
  }

  const handleOpenFeature = () => {
    navigate(step.route)
    handleClose()
  }

  return (
    <div className="modal-overlay" onClick={handleClose} style={{ zIndex: 1200 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 560, padding: '1.75rem' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Compass size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                StudyClub Tour • Step {stepIndex + 1} of {TOUR_STEPS.length}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Quick walkthrough of your essential tools
              </div>
            </div>
          </div>
          <button type="button" onClick={handleClose} style={{ color: 'var(--text-muted)', padding: 4 }} title="Skip tour">
            <X size={18} />
          </button>
        </div>

        {/* Step Card */}
        <div
          style={{
            padding: '1.35rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--gradient-soft)',
            border: '1px solid var(--border)',
            marginBottom: '1.25rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: step.color,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <Icon size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>{step.title}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>{step.subtitle}</div>
            </div>
          </div>

          <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: 8, fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
            {step.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* Step Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: '1.25rem' }}>
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              style={{
                width: idx === stepIndex ? 24 : 8,
                height: 8,
                borderRadius: 99,
                background: idx === stepIndex ? 'var(--accent)' : 'var(--border-strong)',
                transition: 'all 0.2s ease'
              }}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        {/* Footer Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" onClick={handleOpenFeature} className="btn btn-ghost" style={{ fontSize: '0.82rem', padding: '7px 12px' }}>
            Open {step.title.split(' ')[0]} <ArrowRight size={14} />
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {stepIndex > 0 ? (
              <button type="button" onClick={() => setStepIndex(i => i - 1)} className="btn btn-secondary">
                <ArrowLeft size={15} /> Back
              </button>
            ) : (
              <button type="button" onClick={handleClose} className="btn btn-secondary">
                Skip
              </button>
            )}

            {!isLast ? (
              <button type="button" onClick={() => setStepIndex(i => i + 1)} className="btn btn-primary">
                Next <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" onClick={handleClose} className="btn btn-primary">
                Start Studying!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
