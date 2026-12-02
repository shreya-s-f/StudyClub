import { Link } from 'react-router-dom'
import { BookOpen, Users, Sparkles, CalendarCheck, ShieldCheck, Heart, ArrowUpRight, User, Settings } from 'lucide-react'

export default function Footer() {
  return (
    <footer
      style={{
        marginTop: '2.5rem',
        background: 'var(--gradient-soft)',
        borderTop: '1px solid var(--border)',
        padding: '2.25rem 1.75rem 1.5rem',
        borderRadius: '24px 24px 0 0',
        boxShadow: '0 -6px 28px rgba(236, 72, 153, 0.06)',
        width: '100%'
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2rem',
          alignItems: 'start',
          width: '100%'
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

        {/* Platform Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--accent)' }}>
            Platform
          </div>
          <Link to="/dashboard" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowUpRight size={13} /> Dashboard
          </Link>
          <Link to="/clubs" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Users size={13} /> Study Clubs
          </Link>
          <Link to="/ai" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} /> AI Assistant
          </Link>
          <Link to="/planner" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CalendarCheck size={13} /> Planner & Exams
          </Link>
        </div>

        {/* Account & Resources */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--accent-2)' }}>
            Account & Docs
          </div>
          <Link to="/profile" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <User size={13} /> My Profile
          </Link>
          <Link to="/settings" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Settings size={13} /> Settings & Preferences
          </Link>
          <Link to="/guide" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={13} /> Project Guide
          </Link>
          <Link to="/admin" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={13} /> Admin Portal
          </Link>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div
        style={{
          marginTop: '1.5rem',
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
