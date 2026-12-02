import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Settings,
  Sun,
  Moon,
  Bell,
  Clock,
  Shield,
  Download,
  RotateCcw,
  LogOut,
  Volume2,
  Eye,
  Save,
  Sparkles
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { usePomodoro } from '../contexts/PomodoroContext'
import toast from 'react-hot-toast'

const STORAGE_KEY = 'studyclub_user_settings'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { soundTrack, setSoundTrack } = usePomodoro()
  const navigate = useNavigate()

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : {
        focusMinutes: 25,
        breakMinutes: 5,
        autoStartBreaks: true,
        studyReminders: true,
        clubChatAlerts: true,
        weeklyEmailDigest: false,
        showOnLeaderboard: true,
        showOnlineStatus: true
      }
    } catch {
      return {
        focusMinutes: 25,
        breakMinutes: 5,
        autoStartBreaks: true,
        studyReminders: true,
        clubChatAlerts: true,
        weeklyEmailDigest: false,
        showOnLeaderboard: true,
        showOnlineStatus: true
      }
    }
  })

  const updatePref = (key, value) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }

  const handleSaveAll = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
      toast.success('All settings saved!')
    } catch {
      toast.error('Unable to save settings')
    }
  }

  const handleExportAccountData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        user: {
          name: user?.name,
          username: user?.username,
          email: user?.email,
          major: user?.major,
          role: user?.role
        },
        preferences: prefs,
        theme
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `StudyClub_Settings_${user?.username || 'user'}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      toast.success('Downloaded account settings & data!')
    } catch {
      toast.error('Failed to export data')
    }
  }

  const handleResetDefaults = () => {
    const defaults = {
      focusMinutes: 25,
      breakMinutes: 5,
      autoStartBreaks: true,
      studyReminders: true,
      clubChatAlerts: true,
      weeklyEmailDigest: false,
      showOnLeaderboard: true,
      showOnlineStatus: true
    }
    setPrefs(defaults)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults)) } catch {}
    toast.success('Settings restored to defaults')
  }

  const ToggleRow = ({ label, description, checked, onChange }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '0.85rem 0', borderBottom: '1px solid var(--border)' }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{label}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{description}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        style={{
          width: 48,
          height: 26,
          borderRadius: 99,
          background: checked ? 'var(--gradient-brand)' : 'var(--border-strong)',
          position: 'relative',
          transition: 'all 0.2s ease',
          flexShrink: 0
        }}
        aria-pressed={checked}
      >
        <span
          style={{
            position: 'absolute',
            top: 3,
            left: checked ? 25 : 3,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: '#FFFFFF',
            boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
            transition: 'left 0.2s ease'
          }}
        />
      </button>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      {/* ── HEADER ── */}
      <div
        className="card"
        style={{
          padding: '2rem',
          background: 'var(--gradient-soft)',
          border: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--gradient-brand)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <Settings size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: 0 }}>Settings & Preferences</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '4px 0 0' }}>
              Customize your StudyClub appearance, Pomodoro focus timer, notifications, and privacy controls.
            </p>
          </div>
        </div>
        <button type="button" onClick={handleSaveAll} className="btn btn-primary">
          <Save size={16} /> Save Preferences
        </button>
      </div>

      {/* ── SETTINGS GRID ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* 1. Appearance & Theme */}
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--accent)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Appearance & Theme</h2>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
            Switch between the signature Light Pink, White & Sky Blue theme or Dark Mode.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 6 }}>
            <button
              type="button"
              onClick={() => { if (theme === 'dark') toggleTheme() }}
              className="card"
              style={{
                padding: '1rem',
                textAlign: 'left',
                border: theme === 'light' ? '2px solid var(--accent)' : '1px solid var(--border)',
                background: 'linear-gradient(135deg, #FFF1F7 0%, #FFFFFF 55%, #EBF5FF 100%)',
                color: '#1E2438'
              }}
            >
              <Sun size={18} color="#EC4899" style={{ marginBottom: 6 }} />
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Pastel Light</div>
              <div style={{ fontSize: '0.74rem', color: '#535E7A' }}>Pink, White & Sky Blue</div>
            </button>

            <button
              type="button"
              onClick={() => { if (theme === 'light') toggleTheme() }}
              className="card"
              style={{
                padding: '1rem',
                textAlign: 'left',
                border: theme === 'dark' ? '2px solid var(--accent-2)' : '1px solid var(--border)',
                background: '#1B1829',
                color: '#FDF4FA'
              }}
            >
              <Moon size={18} color="#38BDF8" style={{ marginBottom: 6 }} />
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Midnight Dark</div>
              <div style={{ fontSize: '0.74rem', color: '#C5CBE3' }}>Low-light study mode</div>
            </button>
          </div>
        </div>

        {/* 2. Pomodoro & Audio */}
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="var(--accent-2)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Focus & Pomodoro Defaults</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Focus Session (mins)</label>
              <select
                className="input"
                value={prefs.focusMinutes}
                onChange={(e) => updatePref('focusMinutes', Number(e.target.value))}
              >
                <option value={15}>15 minutes (Sprint)</option>
                <option value={25}>25 minutes (Classic)</option>
                <option value={45}>45 minutes (Deep Work)</option>
                <option value={50}>50 minutes (Lecture)</option>
              </select>
            </div>
            <div>
              <label className="label">Break Length (mins)</label>
              <select
                className="input"
                value={prefs.breakMinutes}
                onChange={(e) => updatePref('breakMinutes', Number(e.target.value))}
              >
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Volume2 size={14} /> Default Ambient Soundscape
            </label>
            <select
              className="input"
              value={soundTrack}
              onChange={(e) => setSoundTrack(e.target.value)}
            >
              <option value="none">Off (Silence)</option>
              <option value="rain">🌧️ Gentle Rain Waves</option>
              <option value="lofi">🎧 Chill Lo-Fi Beats</option>
              <option value="coffee">☕ Cafe Ambience</option>
            </select>
          </div>

          <ToggleRow
            label="Auto-start Break Timer"
            description="Automatically transition into break mode when a Pomodoro finishes"
            checked={prefs.autoStartBreaks}
            onChange={(val) => updatePref('autoStartBreaks', val)}
          />
        </div>

        {/* 3. Notifications */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Bell size={18} color="var(--accent)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Notifications</h2>
          </div>
          <ToggleRow
            label="Daily Study Reminders"
            description="Gentle nudges to maintain your daily study streak"
            checked={prefs.studyReminders}
            onChange={(val) => updatePref('studyReminders', val)}
          />
          <ToggleRow
            label="Study Club Chat Alerts"
            description="Notify when peers post notes or messages in your active club"
            checked={prefs.clubChatAlerts}
            onChange={(val) => updatePref('clubChatAlerts', val)}
          />
          <ToggleRow
            label="Weekly Progress Digest"
            description="Summary of your focus hours, completed tasks, and XP"
            checked={prefs.weeklyEmailDigest}
            onChange={(val) => updatePref('weeklyEmailDigest', val)}
          />
        </div>

        {/* 4. Privacy & Data */}
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--accent-3)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Privacy & Account Data</h2>
          </div>

          <ToggleRow
            label="Public Club Leaderboard"
            description="Show my focus hours on Study Club rankings"
            checked={prefs.showOnLeaderboard}
            onChange={(val) => updatePref('showOnLeaderboard', val)}
          />
          <ToggleRow
            label="Online Study Presence"
            description="Show peers when I am actively studying in a virtual room"
            checked={prefs.showOnlineStatus}
            onChange={(val) => updatePref('showOnlineStatus', val)}
          />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" onClick={handleExportAccountData} className="btn btn-secondary">
              <Download size={15} /> Export My Data
            </button>
            <button type="button" onClick={handleResetDefaults} className="btn btn-secondary">
              <RotateCcw size={15} /> Reset Defaults
            </button>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="btn"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)', marginLeft: 'auto' }}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
