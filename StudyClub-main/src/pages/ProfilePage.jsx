import { useRef, useState } from 'react'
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
  Settings,
  Upload,
  Link2,
  Plus,
  X,
  Palette
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useClub } from '../contexts/ClubContext'
import { HERO_AVATARS, PHOTO_AVATARS } from '../data/avatars'
import toast from 'react-hot-toast'

const BANNER_THEMES = [
  { id: 'soft', label: 'Pastel Pink & Blue', bg: 'var(--gradient-soft)' },
  { id: 'pink', label: 'Rose Blossom', bg: 'linear-gradient(135deg, #FCE7F3 0%, #FFF1F7 55%, #FFFFFF 100%)' },
  { id: 'blue', label: 'Sky Breeze', bg: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 55%, #FFFFFF 100%)' },
  { id: 'aurora', label: 'Vibrant Aurora', bg: 'linear-gradient(135deg, rgba(244,114,182,0.22) 0%, rgba(255,255,255,0.92) 50%, rgba(56,189,248,0.22) 100%)' }
]

const FRAME_COLORS = [
  { id: 'white', label: 'Crisp White', border: '#FFFFFF' },
  { id: 'pink', label: 'Rose Pink', border: '#EC4899' },
  { id: 'blue', label: 'Sky Blue', border: '#0EA5E9' },
  { id: 'purple', label: 'Indigo', border: '#6366F1' },
  { id: 'gold', label: 'Scholar Gold', border: '#F59E0B' }
]

export default function ProfilePage() {
  const { user, updateUserProfile, checkUsernameAvailability } = useAuth()
  const { clubs } = useClub()
  const fileInputRef = useRef(null)

  const [name, setName] = useState(user?.name || '')
  const [username, setUsername] = useState(user?.username || '')
  const [email, setEmail] = useState(user?.email || '')
  const [major, setMajor] = useState(user?.major || 'Computer Science & AI')
  const [university, setUniversity] = useState(user?.university || 'Global Tech University')
  const [targetExam, setTargetExam] = useState(user?.targetExam || 'Fall Semester Finals')
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(user?.weeklyGoalHours || 20)
  const [bio, setBio] = useState(
    user?.bio || 'Focused on mastering core concepts through Pomodoro sessions, collaborative study clubs, and active recall.'
  )
  const [avatar, setAvatar] = useState(user?.avatar || HERO_AVATARS[0].url)
  const [customAvatarUrl, setCustomAvatarUrl] = useState('')
  const [avatarTab, setAvatarTab] = useState('heroes') // 'heroes' | 'photos'
  const [bannerTheme, setBannerTheme] = useState(user?.bannerTheme || 'soft')
  const [frameColor, setFrameColor] = useState(user?.frameColor || 'pink')
  const [subjects, setSubjects] = useState(user?.subjects || ['Quantum Physics', 'Machine Learning', 'Calculus'])
  const [newSubject, setNewSubject] = useState('')
  const [saving, setSaving] = useState(false)

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file (PNG, JPG, WebP, SVG)')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Please select an image smaller than 2 MB')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result)
        updateUserProfile({ avatar: reader.result })
        toast.success('Custom photo uploaded and applied!')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleApplyCustomUrl = () => {
    if (!customAvatarUrl.trim()) return
    setAvatar(customAvatarUrl.trim())
    updateUserProfile({ avatar: customAvatarUrl.trim() })
    setCustomAvatarUrl('')
    toast.success('Avatar updated from URL!')
  }

  const handleSelectAvatar = (url, label) => {
    setAvatar(url)
    updateUserProfile({ avatar: url })
    toast.success(`${label} avatar selected!`)
  }

  const handleAddSubject = () => {
    const trimmed = newSubject.trim()
    if (!trimmed) return
    if (subjects.includes(trimmed)) {
      toast.error('Subject already added')
      return
    }
    setSubjects([...subjects, trimmed])
    setNewSubject('')
  }

  const handleRemoveSubject = (sub) => {
    setSubjects(subjects.filter((s) => s !== sub))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Full name cannot be empty')
      return
    }

    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '')
    if (!cleanUsername) {
      toast.error('Username cannot be empty')
      return
    }

    if (cleanUsername !== (user?.username || '').toLowerCase()) {
      const check = await checkUsernameAvailability(cleanUsername)
      if (!check.available) {
        toast.error(check.message)
        return
      }
    }

    setSaving(true)
    try {
      await updateUserProfile({
        name: name.trim(),
        username: cleanUsername,
        email: email.trim(),
        major: major.trim(),
        university: university.trim(),
        targetExam: targetExam.trim(),
        weeklyGoalHours: Number(weeklyGoalHours) || 20,
        bio: bio.trim(),
        avatar,
        bannerTheme,
        frameColor,
        subjects
      })
      toast.success('Profile & customizations saved!')
    } catch (err) {
      toast.error(err?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const xp = Number(user?.xp ?? 0)
  const level = Number(user?.level ?? 1)
  const xpInLevel = xp % 500
  const xpProgress = Math.min(100, Math.round((xpInLevel / 500) * 100))
  const activeBanner = BANNER_THEMES.find((b) => b.id === bannerTheme) || BANNER_THEMES[0]
  const activeFrame = FRAME_COLORS.find((f) => f.id === frameColor) || FRAME_COLORS[1]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      {/* ── PROFILE HERO HEADER ── */}
      <div
        className="card"
        style={{
          padding: '2rem',
          background: activeBanner.bg,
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
                width: 98,
                height: 98,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `4px solid ${activeFrame.border}`,
                boxShadow: 'var(--shadow-md)',
                background: '#FFFFFF'
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                position: 'absolute',
                bottom: 2,
                right: 2,
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: 'var(--gradient-brand)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid white',
                cursor: 'pointer'
              }}
              title="Upload custom profile photo"
            >
              <Camera size={14} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="badge badge-pink">
                {user?.role === 'admin' ? <><ShieldCheck size={12} /> Administrator</> : <><GraduationCap size={12} /> Student Scholar</>}
              </span>
              <span className="badge badge-blue font-mono">@{username || user?.username || 'scholar'}</span>
              <span className="badge badge-purple"><Flame size={12} /> {user?.streak || 7} Day Streak</span>
            </div>
            <h1 style={{ fontSize: '1.95rem', fontWeight: 800, margin: 0 }}>{name || user?.name || 'Student'}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              {major} · {university} · Goal: <strong>{targetExam}</strong>
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-primary">
            <Upload size={15} /> Upload Photo
          </button>
          <Link to="/settings" className="btn btn-secondary">
            <Settings size={16} /> Settings
          </Link>
        </div>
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
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>{xpInLevel} / 500 XP • Total {xp} XP</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Study Hours</span>
            <Clock size={18} color="var(--accent-2)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{Number(user?.totalHours ?? 0)}h</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-2)', marginTop: 6 }}>Goal: {weeklyGoalHours}h / week</div>
        </div>

        <div className="card card-hover" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Pomodoros Done</span>
            <CheckCircle2 size={18} color="var(--accent-3)" />
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{Number(user?.pomodoros ?? 0)}</div>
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

      {/* ── MAIN PROFILE EDITOR & AVATAR STUDIO ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Left: Editable Student Details */}
        <form onSubmit={handleSaveProfile} className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Edit Profile Details</h2>
            <span className="badge badge-blue">Live Sync</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div>
              <label className="label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="label">Username</label>
              <input
                className="input font-mono"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="unique_handle"
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div>
              <label className="label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="email" className="input" style={{ paddingLeft: 36 }} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Major / Stream</label>
              <div style={{ position: 'relative' }}>
                <BookOpen size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={major} onChange={(e) => setMajor(e.target.value)} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div>
              <label className="label">University / School</label>
              <div style={{ position: 'relative' }}>
                <Building2 size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input className="input" style={{ paddingLeft: 36 }} value={university} onChange={(e) => setUniversity(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Target Exam / Goal</label>
              <input className="input" value={targetExam} onChange={(e) => setTargetExam(e.target.value)} placeholder="e.g. Finals, MCAT, JEE" />
            </div>
          </div>

          <div>
            <label className="label">Weekly Focus Goal (Hours)</label>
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

          {/* Favorite Subjects / Tags */}
          <div>
            <label className="label">My Study Subjects</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {subjects.map((sub) => (
                <span key={sub} className="badge badge-pink" style={{ gap: 6 }}>
                  {sub}
                  <button type="button" onClick={() => handleRemoveSubject(sub)} style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                placeholder="Add a subject (e.g. Organic Chemistry)..."
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddSubject()
                  }
                }}
              />
              <button type="button" onClick={handleAddSubject} className="btn btn-secondary">
                <Plus size={15} /> Add
              </button>
            </div>
          </div>

          <div>
            <label className="label">Bio & Study Motto</label>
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

        {/* Right: Avatar Studio & Theme Customizer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0 }}>🦸 Avatar & Photo Studio</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setAvatarTab('heroes')}
                  className={`tab-btn ${avatarTab === 'heroes' ? 'active' : ''}`}
                  style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                >
                  Heroes & Characters
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarTab('photos')}
                  className={`tab-btn ${avatarTab === 'photos' ? 'active' : ''}`}
                  style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                >
                  Portraits
                </button>
              </div>
            </div>

            {avatarTab === 'heroes' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 10 }}>
                {HERO_AVATARS.map((hero) => {
                  const selected = avatar === hero.url
                  return (
                    <button
                      key={hero.id}
                      type="button"
                      onClick={() => handleSelectAvatar(hero.url, hero.label)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 5,
                        padding: '8px 4px',
                        borderRadius: '14px',
                        background: selected ? 'var(--accent-soft)' : 'var(--bg-secondary)',
                        border: selected ? '2px solid var(--accent)' : '1px solid var(--border)',
                        transition: 'transform 0.15s'
                      }}
                    >
                      <img src={hero.url} alt={hero.label} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-primary)' }}>{hero.label}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {PHOTO_AVATARS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectAvatar(preset, `Portrait ${idx + 1}`)}
                    style={{
                      padding: 2,
                      borderRadius: '50%',
                      border: avatar === preset ? '3px solid var(--accent)' : '2px solid var(--border)'
                    }}
                  >
                    <img src={preset} alt={`Portrait ${idx + 1}`} style={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                  </button>
                ))}
              </div>
            )}

            {/* Upload or Paste URL */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              <label className="label" style={{ marginBottom: 0 }}>Or Paste Custom Image URL</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Link2 size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    className="input"
                    style={{ paddingLeft: 32 }}
                    placeholder="https://example.com/my-photo.jpg"
                    value={customAvatarUrl}
                    onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  />
                </div>
                <button type="button" onClick={handleApplyCustomUrl} className="btn btn-secondary">
                  Apply
                </button>
              </div>
            </div>

            {/* Frame & Banner Customization */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              <div>
                <label className="label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Palette size={13} /> Avatar Ring Color
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {FRAME_COLORS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFrameColor(f.id)}
                      title={f.label}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: f.border,
                        border: frameColor === f.id ? '3px solid var(--text-primary)' : '1px solid var(--border-strong)',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Profile Banner Style</label>
                <select
                  className="input"
                  value={bannerTheme}
                  onChange={(e) => setBannerTheme(e.target.value)}
                >
                  {BANNER_THEMES.map((b) => (
                    <option key={b.id} value={b.id}>{b.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Study Clubs & Badges */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: 0 }}>My Study Clubs</h3>
              <Link to="/clubs" className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                Manage →
              </Link>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {clubs.map((club) => (
                <div
                  key={club.id}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-blue)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{club.name}</div>
                  <span className="badge badge-pink font-mono">{club.join_code}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem', background: 'var(--gradient-soft)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Sparkles size={17} color="var(--accent)" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>Earned Academic Badges</h3>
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
