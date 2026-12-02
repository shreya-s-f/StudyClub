import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  GraduationCap,
  Award,
  Flame,
  Clock,
  CheckCircle2,
  Users,
  Save,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Building2,
  Target,
  Camera,
  Settings
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useClub } from '../contexts/ClubContext'
import toast from 'react-hot-toast'

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=180&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=180&q=80'
]

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth()
  const { clubs } = useClub()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [major, setMajor] = useState(user?.major || 'Computer Science & AI')
  const [university, setUniversity] = useState(user?.university || 'Global Tech University')
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(user?.weeklyGoalHours || 20)
  const [bio, setBio] = useState(
    user?.bio || 'Focused on mastering core concepts through Pomodoro sessions, collaborative study clubs, and active recall.'
  )
  const [avatar, setAvatar] = useState(
    user?.avatar || AVATAR_PRESETS[0]
  )
  const [saving, setSaving] = useState(false)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Full name cannot be empty')
      return
    }
    setSaving(true)
    try {
      updateUserProfile({
        name: name.trim(),
        email: email.trim(),
        major: major.trim(),
        university: university.trim(),
        weeklyGoalHours: Number(weeklyGoalHours) || 20,
        bio: bio.trim(),
        avatar
      })
      toast.success('Profile updated successfully!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const xp = user?.xp || 3650
  const level = user?.level || 5
  const xpProgress = Math.min(100, Math.round((xp / 5000) * 100))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      {/* ── PROFILE HERO HEADER ── */}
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
          gap: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <img
              src={avatar}
              alt={name || 'User Avatar'}
              style={{
                width: 92,
                height: 92,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid white',
                boxShadow: 'var(--shadow-md)'
              }}
            />
            <span
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'var(--gradient-brand)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid white'
              }}
            >
              <Camera size={13} />
            </span>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="badge badge-pink">
                {user?.role === 'admin' ? <><ShieldCheck size={12} /> Administrator</> : <><GraduationCap size={12} /> Student Scholar</>}
              </span>
              <span className="badge badge-blue font-mono">@{user?.username || 'scholar'}</span>
              <span className="badge badge-purple"><Flame size={12} /> {user?.streak || 7} Day Streak</span>
            </div>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, margin: 0 }}>{name || user?.name || 'Student'}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              {major} · {university}
            </p>
          </div>
        </div>

        <Link to="/settings" className="btn btn-secondary">
          <Settings size={16} /> Account Settings
        </Link>
      </div>

      {/* ── ACADEMIC STATS ROW ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem' }}>
        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Scholar Level</span>
            <Award size={18} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>Level {level}</div>
          <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 99, overflow: 'hidden', marginTop: 8 }}>
            <div style={{ width: `${xpProgress}%`, height: '100%', background: 'var(--gradient-brand)' }} />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>{xp} / 5000 XP</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Study Hours</span>
            <Clock size={18} color="var(--accent-2)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{user?.totalHours || 36.5}h</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-2)', marginTop: 6 }}>Goal: {weeklyGoalHours}h / week</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Pomodoros Done</span>
            <CheckCircle2 size={18} color="var(--accent-3)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{user?.pomodoros || 88}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>Deep focus sessions</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Study Clubs</span>
            <Users size={18} color="var(--accent)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{clubs.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>Active memberships</div>
        </div>
      </div>

      {/* ── MAIN PROFILE FORM & CLUBS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        <form onSubmit={handleSaveProfile} className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Personal & Academic Details</h2>
            <span className="badge badge-blue">Editable</span>
          </div>

          {/* Avatar Picker */}
          <div>
            <label className="label">Choose Profile Avatar</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {AVATAR_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatar(preset)}
                  style={{
                    padding: 2,
                    borderRadius: '50%',
                    border: avatar === preset ? '3px solid var(--accent)' : '2px solid var(--border)',
                    transition: 'transform 0.15s'
                  }}
                >
                  <img src={preset} alt={`Preset ${idx + 1}`} style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="label">Unique Username</label>
              <input className="input font-mono" value={`@${user?.username || 'scholar'}`} disabled style={{ opacity: 0.75, cursor: 'not-allowed' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="email" className="input" style={{ paddingLeft: 36 }} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Major / Department</label>
              <div style={{ position: 'relative' }}>
                <BookOpen size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={major} onChange={(e) => setMajor(e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">University / School</label>
              <div style={{ position: 'relative' }}>
                <Building2 size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={university} onChange={(e) => setUniversity(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Weekly Goal (Hours)</label>
              <div style={{ position: 'relative' }}>
                <Target size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="number"
                  min={1}
                  max={100}
                  className="input"
                  style={{ paddingLeft: 36 }}
                  value={weeklyGoalHours}
                  onChange={(e) => setWeeklyGoalHours(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label">Bio & Study Goals</label>
            <textarea
              className="input"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share what you're studying this semester..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="submit" disabled={saving} className="btn btn-primary">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Right Column: Active Memberships & Badges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>My Study Clubs</h3>
              <Link to="/clubs" className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                Manage Clubs →
              </Link>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {clubs.map((club) => (
                <div
                  key={club.id}
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: '12px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-blue)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{club.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{club.description}</div>
                  </div>
                  <span className="badge badge-pink font-mono">{club.join_code}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '1.75rem', background: 'var(--gradient-soft)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Sparkles size={18} color="var(--accent)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Earned Academic Badges</h3>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-pink">🔥 7-Day Streak</span>
              <span className="badge badge-blue">⚡ Fast Learner</span>
              <span className="badge badge-purple">🧠 Quiz Master</span>
              <span className="badge badge-pink">👥 Club Collaborator</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
