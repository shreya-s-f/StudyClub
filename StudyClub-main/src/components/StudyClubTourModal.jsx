import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Clock,
  Sparkles,
  CalendarCheck,
  Trophy,
  ArrowRight,
  ArrowLeft,
  X
} from 'lucide-react'

const TOUR_STEPS = [
  {
    id: 'dashboard',
    target: 'nav-dashboard',
    placement: 'right',
    title: 'Dashboard',
    route: '/dashboard',
    icon: LayoutDashboard,
    color: '#EC4899',
    description: 'Your home screen showing your daily focus goal, tasks due, XP level, and your Monday–Sunday Weekly Study Hours chart.'
  },
  {
    id: 'clubs',
    target: 'nav-clubs',
    placement: 'right',
    title: 'Study Clubs',
    route: '/clubs',
    icon: Users,
    color: '#0EA5E9',
    description: 'Create a study club or join one with a code. Study together in the Virtual Study Room with camera/mic, group chat, shared notes, and club leaderboard.'
  },
  {
    id: 'ai',
    target: 'nav-ai',
    placement: 'right',
    title: 'AI Assistant',
    route: '/ai',
    icon: Sparkles,
    color: '#8B5CF6',
    description: 'Chat with StudyBot, generate 3D flashcards and quizzes, analyze PDFs, Word docs, photos, YouTube or website links, and build exam study plans.'
  },
  {
    id: 'planner',
    target: 'nav-planner',
    placement: 'right',
    title: 'Planner & Tasks',
    route: '/planner',
    icon: CalendarCheck,
    color: '#10B981',
    description: 'Organize assignments in the Kanban board (To Do, In Progress, Done), track exam dates on the calendar, and save study notes.'
  },
  {
    id: 'pomodoro',
    target: 'header-pomodoro',
    placement: 'bottom',
    title: 'Focus Pomodoro Timer',
    route: '/dashboard',
    icon: Clock,
    color: '#6366F1',
    description: 'Start or pause a 25-minute focus timer from anywhere in the app. Completed sessions automatically add to your Focus Hours, XP, and Weekly Chart.'
  },
  {
    id: 'badges',
    target: 'header-streak',
    placement: 'bottom',
    title: 'Daily Streak & Achievements',
    route: '/dashboard',
    icon: Trophy,
    color: '#F59E0B',
    description: 'Your daily study streak is tracked automatically every day you study. Open Achievements & Badges in the sidebar to track your unlocked milestones.'
  }
]

export default function StudyClubTourModal({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [targetRect, setTargetRect] = useState(null)
  const navigate = useNavigate()

  const step = TOUR_STEPS[stepIndex]

  useEffect(() => {
    if (!isOpen) return

    const updatePosition = () => {
      const el = document.querySelector(`[data-tour="${step.target}"]`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
        const r = el.getBoundingClientRect()
        setTargetRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
          right: r.right,
          bottom: r.bottom
        })
      } else {
        setTargetRect(null)
      }
    }

    const timer = setTimeout(updatePosition, 80)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen, stepIndex, step.target])

  if (!isOpen) return null

  const Icon = step.icon
  const isLast = stepIndex === TOUR_STEPS.length - 1

  const handleClose = () => {
    setStepIndex(0)
    onClose()
  }

  const handleNext = () => {
    if (isLast) {
      handleClose()
    } else {
      const nextStep = TOUR_STEPS[stepIndex + 1]
      setStepIndex(i => i + 1)
      if (nextStep?.route) navigate(nextStep.route)
    }
  }

  const handleBack = () => {
    if (stepIndex > 0) {
      const prevStep = TOUR_STEPS[stepIndex - 1]
      setStepIndex(i => i - 1)
      if (prevStep?.route) navigate(prevStep.route)
    }
  }

  // Compute safe popover coordinates near the highlighted element
  const cardWidth = Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 32 : 360)
  let cardTop = 100
  let cardLeft = 24

  if (targetRect && typeof window !== 'undefined') {
    const vw = window.innerWidth
    const vh = window.innerHeight

    if (step.placement === 'right' && targetRect.right + 18 + cardWidth < vw - 16) {
      cardLeft = targetRect.right + 18
      cardTop = Math.max(16, Math.min(targetRect.top - 12, vh - 270))
    } else {
      cardLeft = Math.max(16, Math.min(targetRect.left + targetRect.width / 2 - cardWidth / 2, vw - cardWidth - 16))
      const belowTop = targetRect.bottom + 16
      cardTop = belowTop + 250 < vh ? belowTop : Math.max(16, targetRect.top - 250)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1400, pointerEvents: 'auto' }}>
      {/* Spotlight Highlight Box (casts dark overlay everywhere else) */}
      {targetRect ? (
        <div
          style={{
            position: 'fixed',
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            borderRadius: 14,
            border: '2.5px solid #EC4899',
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.58), 0 0 24px rgba(236, 72, 153, 0.55)',
            pointerEvents: 'none',
            transition: 'all 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
      ) : (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.58)' }} />
      )}

      {/* Positioned Explanation Popover */}
      <div
        className="card"
        style={{
          position: 'fixed',
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          padding: '1.25rem 1.35rem',
          background: 'var(--bg-card-solid)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 1402,
          transition: 'top 0.25s ease, left 0.25s ease'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span className="badge badge-pink" style={{ fontSize: '0.7rem', fontWeight: 800 }}>
            Feature {stepIndex + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleClose}
            style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', fontWeight: 600 }}
            title="Skip Tour"
          >
            Skip Tour <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: step.color,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Icon size={20} />
          </div>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>{step.title}</h3>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 0 14px' }}>
          {step.description}
        </p>

        {/* Step Dots */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStepIndex(idx)
                if (s.route) navigate(s.route)
              }}
              style={{
                width: idx === stepIndex ? 22 : 7,
                height: 7,
                borderRadius: 99,
                background: idx === stepIndex ? 'var(--accent)' : 'var(--border-strong)',
                transition: 'all 0.2s ease'
              }}
              aria-label={`Step ${idx + 1}`}
            />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={handleClose} className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '6px 10px' }}>
            Skip
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {stepIndex > 0 && (
              <button type="button" onClick={handleBack} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '7px 12px' }}>
                <ArrowLeft size={14} /> Back
              </button>
            )}
            <button type="button" onClick={handleNext} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
              {isLast ? 'Finish Tour' : 'Next'} {!isLast && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
