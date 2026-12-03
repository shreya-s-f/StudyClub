import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Sparkles,
  CalendarCheck,
  Sun,
  Moon,
  LogOut,
  Play,
  Pause,
  RotateCcw,
  Flame,
  Search,
  Bell,
  BookOpen,
  Trophy,
  Activity,
  ShieldCheck,
  Megaphone,
  X,
  User,
  Settings
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { usePomodoro } from '../../contexts/PomodoroContext'
import { useClub } from '../../contexts/ClubContext'
import BadgesModal from '../BadgesModal'
import StudyClubTourModal from '../StudyClubTourModal'
import Footer from './Footer'

export default function AppLayout() {
  const { user, logout, announcements, showTour, openTour, dismissTour } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { formattedTime, isRunning, toggleTimer, resetTimer, mode } = usePomodoro()
  const { activeClub } = useClub()
  const navigate = useNavigate()
  const location = useLocation()
  const isGuidePage = location.pathname === '/guide'

  const [showBadgesModal, setShowBadgesModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [dismissedAnn, setDismissedAnn] = useState(false)

  const handleSignOut = () => {
    logout()
    navigate('/login')
  }

  const activeAnnouncement = announcements?.find(a => a.active)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'transparent' }}>
      {/* ── SIDEBAR NAVIGATION ── */}
      <aside style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-card)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderRight: '1px solid var(--border)',
        padding: '1.5rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        zIndex: 90,
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto'
      }}>
        {/* App Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: user?.role === 'admin'
                ? 'linear-gradient(135deg, #EC4899, #6366F1)'
                : 'var(--gradient-brand)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: 'var(--shadow-md)'
            }}>
              {user?.role === 'admin' ? <ShieldCheck size={22} /> : <BookOpen size={22} />}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
                Study<span className="gradient-text">Club</span>
              </h2>
              <span
                className="badge"
                style={{
                  fontSize: '0.65rem',
                  background: user?.role === 'admin' ? '#FBCFE8' : 'var(--accent-soft)',
                  color: user?.role === 'admin' ? '#9D174D' : 'var(--accent)'
                }}
              >
                {user?.role === 'admin' ? 'ADMIN' : 'PRO'}
              </span>
            </div>
          </div>
        </div>

        {/* Current Signed-In User Profile Pill */}
        <div
          onClick={() => navigate('/profile')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 12px',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            cursor: 'pointer',
            transition: 'border-color var(--transition)'
          }}
          title="View & Edit Profile"
        >
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
            alt="User Avatar"
            style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 6 }}>
              {user?.name || 'Student'}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--accent)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              @{user?.username || user?.email?.split('@')[0] || 'user'}
              {user?.role === 'admin' && (
                <span style={{ color: '#EC4899', marginLeft: 4, fontWeight: 800 }}>[ADMIN]</span>
              )}
            </div>
          </div>
        </div>

        {/* Main Navigation Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {user?.role === 'admin' ? (
            <NavLink
              to="/admin"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.9rem',
                whiteSpace: 'nowrap',
                color: '#9D174D',
                background: isActive ? '#FBCFE8' : 'rgba(244, 114, 182, 0.14)',
                border: '1px solid rgba(244, 114, 182, 0.45)',
                boxShadow: isActive ? 'var(--shadow-sm)' : 'none'
              })}
            >
              <ShieldCheck size={18} style={{ flexShrink: 0 }} />
              <span>Admin Console</span>
              <span
                className="badge"
                style={{
                  marginLeft: 'auto',
                  background: 'rgba(157, 23, 77, 0.12)',
                  color: '#9D174D',
                  fontSize: '0.65rem'
                }}
              >
                ADMIN
              </span>
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/profile"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <User size={18} />
                Profile
              </NavLink>

              <NavLink
                to="/dashboard"
                data-tour="nav-dashboard"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </NavLink>

              <NavLink
                to="/clubs"
                data-tour="nav-clubs"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <Users size={18} />
                Study Clubs
              </NavLink>

              <NavLink
                to="/ai"
                data-tour="nav-ai"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <Sparkles size={18} />
                AI Assistant
              </NavLink>

              <NavLink
                to="/planner"
                data-tour="nav-planner"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <CalendarCheck size={18} />
                Planner & Tasks
              </NavLink>

              <NavLink
                to="/guide"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  background: isActive ? 'var(--accent)' : 'transparent'
                })}
              >
                <BookOpen size={18} />
                Project Guide
              </NavLink>

              <button
                type="button"
                data-tour="nav-badges"
                onClick={() => setShowBadgesModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  gap: 12,
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  width: '100%',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer'
                }}
              >
                <Trophy size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
                <span>Achievements & Badges</span>
              </button>
            </>
          )}
        </nav>

        {/* Bottom Section: Active Study Club directly above Theme Toggle */}
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {user?.role !== 'admin' && activeClub && (
            <div
              onClick={() => navigate('/clubs')}
              style={{
                padding: '12px 14px',
                background: 'var(--accent-soft)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'transform var(--transition), box-shadow var(--transition)'
              }}
              title="Open Active Study Club"
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                ACTIVE CLUB
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{activeClub.name}</div>
              <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Code: {activeClub.join_code}
              </div>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button type="button" onClick={toggleTheme} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>

          {/* Settings Page Link directly below Dark Mode */}
          <NavLink
            to="/settings"
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0.68rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.88rem',
              color: isActive ? 'white' : 'var(--text-primary)',
              background: isActive ? 'var(--accent)' : 'var(--bg-secondary)',
              border: '1px solid var(--border)'
            })}
          >
            <Settings size={16} />
            Settings
          </NavLink>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA & HEADER ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Header Bar */}
        <header style={{
          height: 'var(--header-height)',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          position: 'sticky',
          top: 0,
          zIndex: 80
        }}>
          {/* Left: Search Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, maxWidth: 400 }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input"
                style={{ paddingLeft: 36, height: 38 }}
                placeholder="Search notes, study clubs, AI help..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Right Header Widgets */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Project Guide Quick Pill */}
            <NavLink
              to="/guide"
              className="btn btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: '0.78rem',
                fontWeight: 700,
                borderColor: 'var(--border-strong)',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
              title="Open Project Guide & Documentation in Simple English"
            >
              <BookOpen size={14} color="var(--accent)" /> Project Guide
            </NavLink>

            {/* Admin Console Shortcut Pill for Admins */}
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className="btn btn-secondary"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  borderColor: 'rgba(244, 114, 182, 0.5)',
                  color: '#9D174D',
                  background: '#FBCFE8',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <ShieldCheck size={14} /> Admin Console
              </NavLink>
            )}

            {/* Live Audio Visualizer */}
            {isRunning && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '4px 10px', background: 'var(--accent-soft)', borderRadius: 99 }} title="Focus Audio Visualizer Active">
                <Activity size={16} color="var(--accent)" />
                <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 16 }}>
                  <div style={{ width: 3, height: 12, background: 'var(--accent)', animation: 'pulse 0.5s infinite alternate' }} />
                  <div style={{ width: 3, height: 16, background: 'var(--accent)', animation: 'pulse 0.7s infinite alternate' }} />
                  <div style={{ width: 3, height: 8, background: 'var(--accent)', animation: 'pulse 0.4s infinite alternate' }} />
                </div>
              </div>
            )}

            {/* Persistent Mini Pomodoro Widget */}
            <div data-tour="header-pomodoro" style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px',
              background: 'var(--bg-secondary)',
              borderRadius: 99,
              border: '1px solid var(--border)'
            }}>
              <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>
                {mode === 'work' ? 'FOCUS' : 'BREAK'}
              </span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', width: 48, textAlign: 'center' }}>
                {formattedTime}
              </span>
              <button
                type="button"
                onClick={toggleTimer}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                {isRunning ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 2 }} />}
              </button>
              <button type="button" onClick={resetTimer} style={{ color: 'var(--text-muted)', cursor: 'pointer' }}>
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Quick Tour Button for Students */}
            {user?.role !== 'admin' && (
              <button
                type="button"
                onClick={openTour}
                className="btn btn-ghost"
                style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                title="Take StudyClub Feature Tour"
              >
                Tour
              </button>
            )}

            {/* Streak Badge */}
            <div data-tour="header-streak" style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              background: 'var(--accent-soft)',
              borderRadius: 99,
              color: 'var(--accent)',
              fontWeight: 700,
              fontSize: '0.875rem'
            }}>
              <Flame size={16} />
              {(user?.streak ?? 1)} {(user?.streak ?? 1) === 1 ? 'Day' : 'Days'}
            </div>

            {/* Notifications Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowNotifications(prev => !prev)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-primary)'
                }}
              >
                <Bell size={18} />
                <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: 'var(--accent)', borderRadius: '50%' }} />
              </button>

              {showNotifications && (
                <div className="card" style={{
                  position: 'absolute',
                  right: 0,
                  top: 48,
                  width: 300,
                  padding: '1rem',
                  zIndex: 200,
                  boxShadow: 'var(--shadow-lg)'
                }}>
                  <h4 style={{ marginBottom: 8, fontSize: '0.9rem' }}>Notifications</h4>
                  <div style={{ display: 'grid', gap: 8, fontSize: '0.8125rem' }}>
                    <div style={{ padding: 8, background: 'var(--bg-primary)', borderRadius: 8 }}>
                      🎉 Welcome to StudyClub! Create or join your first study group.
                    </div>
                    {user?.role === 'admin' && (
                      <div style={{ padding: 8, background: 'rgba(255, 77, 77, 0.08)', border: '1px solid rgba(255, 77, 77, 0.2)', borderRadius: 8 }}>
                        🛡️ Administrator session active. You have full system privileges.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ── TOP RIGHT CORNER LOGOUT / SIGN OUT BUTTON ── */}
            <button
              type="button"
              onClick={handleSignOut}
              className="btn btn-secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 'var(--radius-md)',
                color: 'var(--accent)',
                borderColor: 'var(--accent-soft)',
                background: 'var(--accent-soft)',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}
              title="Sign Out of StudyClub"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </header>

        {/* ── BROADCAST ANNOUNCEMENT BANNER ── */}
        {activeAnnouncement && !dismissedAnn && (
          <div
            style={{
              padding: '10px 1.5rem',
              background: activeAnnouncement.type === 'warning'
                ? '#FFF4E5'
                : (activeAnnouncement.type === 'success' ? 'var(--accent-2-soft)' : 'var(--accent-soft)'),
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.875rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
              <Megaphone
                size={16}
                color={activeAnnouncement.type === 'warning'
                  ? '#D97706'
                  : (activeAnnouncement.type === 'success' ? 'var(--accent-2)' : 'var(--accent)')}
              />
              <strong style={{
                color: activeAnnouncement.type === 'warning'
                  ? '#D97706'
                  : (activeAnnouncement.type === 'success' ? 'var(--accent-2)' : 'var(--accent)')
              }}>
                {activeAnnouncement.title}:
              </strong>
              <span style={{ color: 'var(--text-primary)' }}>{activeAnnouncement.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setDismissedAnn(true)}
              style={{ color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
              title="Dismiss announcement banner"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Page Content View */}
        <main style={{ flex: 1, padding: '1.75rem 1.75rem 0', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1 }}>
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>

      {/* ── MODALS ── */}
      <BadgesModal isOpen={showBadgesModal} onClose={() => setShowBadgesModal(false)} />
      <StudyClubTourModal isOpen={showTour} onClose={dismissTour} />
    </div>
  )
}
