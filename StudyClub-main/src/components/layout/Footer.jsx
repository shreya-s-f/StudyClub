import { Link } from 'react-router-dom'
import { BookOpen, Users, Sparkles, CalendarCheck, ShieldCheck, Heart, ArrowUpRight, Copy } from 'lucide-react'
import activeClubPreviewImg from '../../assets/active-club-preview.png'
import toast from 'react-hot-toast'

export default function Footer() {
  const handleCopyCode = () => {
    try {
      navigator.clipboard?.writeText('QUANTUM42')
      toast.success('Copied club code QUANTUM42!')
    } catch {
      toast.success('Club code: QUANTUM42')
    }
  }

  return (
    <footer
      style={{
        marginTop: '2.5rem',
        background: 'var(--gradient-soft)',
        borderTop: '1px solid var(--border)',
        padding: '2.25rem 1.75rem 1.75rem',
        borderRadius: '24px 24px 0 0',
        boxShadow: '0 -6px 28px rgba(236, 72, 153, 0.06)'
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '2rem',
          alignItems: 'center',
          maxWidth: 1400,
          margin: '0 auto'
        }}
      >
        {/* Brand & Mission */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'var(--gradient-brand)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <BookOpen size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                Study<span className="gradient-text">Club</span>
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Collaborative Learning Platform
              </span>
            </div>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            Empowering students worldwide with live study rooms, AI-powered flashcards & quizzes, Pomodoro focus sessions, and smart academic planning.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            <span className="badge badge-pink">Student First</span>
            <span className="badge badge-blue">24/7 AI Tutor</span>
            <span className="badge badge-purple">Live Study Rooms</span>
          </div>
        </div>

        {/* Quick Navigation Links */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem 1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--accent)' }}>
              Platform
            </div>
            <Link to="/dashboard" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ArrowUpRight size={13} /> Dashboard
            </Link>
            <Link to="/clubs" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={13} /> Study Clubs
            </Link>
            <Link to="/ai" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} /> AI Assistant
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--accent-2)' }}>
              Resources
            </div>
            <Link to="/planner" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CalendarCheck size={13} /> Planner & Exams
            </Link>
            <Link to="/guide" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={13} /> Project Guide
            </Link>
            <Link to="/admin" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={13} /> Admin Portal
            </Link>
          </div>
        </div>

        {/* Attached Photo Card at Bottom of Web Page */}
        <div
          className="card card-hover"
          style={{
            padding: '1rem 1.15rem',
            background: 'var(--bg-card-solid)',
            border: '1px solid var(--border-blue)',
            borderRadius: '18px',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#10B981',
                  boxShadow: '0 0 8px #10B981'
                }}
              />
              <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--accent-2)' }}>
                Featured Active Club
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="badge badge-pink"
              style={{ cursor: 'pointer', fontSize: '0.7rem' }}
              title="Copy join code"
            >
              <Copy size={11} /> QUANTUM42
            </button>
          </div>

          <div
            style={{
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img
              src={activeClubPreviewImg}
              alt="Active Club — Quantum Physics Guild (Code: QUANTUM42)"
              style={{
                width: '100%',
                maxHeight: 150,
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            <span>Join peers studying Quantum Mechanics live</span>
            <Link to="/clubs" style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              Join <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div
        style={{
          maxWidth: 1400,
          margin: '1.5rem auto 0',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.78rem',
          color: 'var(--text-muted)'
        }}
      >
        <span>© {new Date().getFullYear()} StudyClub Platform. Built for focused, collaborative learning.</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          Crafted with <Heart size={13} color="#EC4899" fill="#EC4899" /> in Light Pink, White & Sky Blue
        </span>
      </div>
    </footer>
  )
}
