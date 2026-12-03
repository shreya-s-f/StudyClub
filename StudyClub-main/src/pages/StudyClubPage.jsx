import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Users,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Send,
  Plus,
  Key,
  Trophy,
  BookOpen,
  MessageSquare,
  Copy,
  Check,
  Trash2
} from 'lucide-react'
import { useClub } from '../contexts/ClubContext'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../services/db'
import toast from 'react-hot-toast'

const FOCUS_TAGS = ['Studying', 'Deep Focus', 'Break', 'Need Help']

export default function StudyClubPage() {
  const { clubs, activeClub, setActiveClub, reloadClubs } = useClub()
  const { user } = useAuth()

  const [activeTab, setActiveTab] = useState('room') // 'room' | 'chat' | 'resources' | 'leaderboard'
  const [members, setMembers] = useState([])
  const [messages, setMessages] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [resources, setResources] = useState([])
  const [scratchpad, setScratchpad] = useState('')
  const [padSaveState, setPadSaveState] = useState('Saved')

  const [messageInput, setMessageInput] = useState('')
  const [sendingMsg, setSendingMsg] = useState(false)
  const [joinCodeInput, setJoinCodeInput] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)

  // New club form
  const [newClubName, setNewClubName] = useState('')
  const [newClubDesc, setNewClubDesc] = useState('')

  // Virtual room controls
  const [micOn, setMicOn] = useState(false)
  const [camOn, setCamOn] = useState(false)
  const [handRaised, setHandRaised] = useState(false)
  const [focusTag, setFocusTag] = useState('Studying')
  const [cameraStream, setCameraStream] = useState(null)
  const [micStream, setMicStream] = useState(null)
  const videoRef = useRef(null)
  const padTimerRef = useRef(null)
  const activeTabRef = useRef(activeTab)
  activeTabRef.current = activeTab

  const captureVideoSnapshot = useCallback(() => {
    try {
      const video = videoRef.current
      if (!video || video.readyState < 2) return null
      const canvas = document.createElement('canvas')
      canvas.width = 240
      canvas.height = 180
      const ctx = canvas.getContext('2d')
      if (!ctx) return null
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/jpeg', 0.55)
    } catch {
      return null
    }
  }, [])

  // Resource form
  const [newResourceTitle, setNewResourceTitle] = useState('')
  const [newResourceTag, setNewResourceTag] = useState('Note')
  const [copiedCode, setCopiedCode] = useState(false)

  const copyJoinCode = async (code) => {
    if (!code) return
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code)
      } else {
        throw new Error('Clipboard API unavailable')
      }
    } catch {
      try {
        const ta = document.createElement('textarea')
        ta.value = code
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.focus()
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {
        toast.error('Unable to copy code')
        return
      }
    }
    setCopiedCode(true)
    toast.success(`Copied join code: ${code}`)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const loadWorkspace = useCallback(async (clubId, syncScratchpad = true) => {
    if (!clubId) return
    try {
      const ws = await db.getClubWorkspace(clubId)
      setMembers(ws.members || [])
      setMessages(ws.messages || [])
      setResources(ws.resources || [])
      setLeaderboard(ws.leaderboard || [])
      if (syncScratchpad) {
        setScratchpad(ws.scratchpad || '')
      }
    } catch (err) {
      console.error('Failed to load club workspace:', err)
    }
  }, [])

  useEffect(() => {
    if (!activeClub?.id) return
    loadWorkspace(activeClub.id, true)
    const intervalMs = activeTab === 'room' ? 2500 : 6000
    const interval = setInterval(() => {
      loadWorkspace(activeClub.id, activeTabRef.current !== 'resources')
    }, intervalMs)
    return () => clearInterval(interval)
  }, [activeClub?.id, activeTab, loadWorkspace])

  // Manage real mic stream when micOn is toggled
  useEffect(() => {
    let activeAudio = null
    async function syncMic() {
      if (micOn) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return
        try {
          activeAudio = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
          setMicStream(activeAudio)
        } catch {
          // Keep micOn indicator synced even if browser denies mic hardware
        }
      } else {
        setMicStream((prev) => {
          if (prev) prev.getTracks().forEach(t => t.stop())
          return null
        })
      }
    }
    syncMic()
    return () => {
      if (activeAudio) activeAudio.getTracks().forEach(t => t.stop())
    }
  }, [micOn])

  // Manage real webcam stream when camOn is toggled
  useEffect(() => {
    let activeStream = null
    async function syncCamera() {
      if (camOn) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          toast.error('Camera is not supported in this browser.')
          setCamOn(false)
          return
        }
        try {
          activeStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
          setCameraStream(activeStream)
        } catch {
          toast.error('Camera permission denied or no camera found. Showing your avatar.')
          setCamOn(false)
        }
      } else {
        setCameraStream((prev) => {
          if (prev) prev.getTracks().forEach(t => t.stop())
          return null
        })
      }
    }
    syncCamera()
    return () => {
      if (activeStream) activeStream.getTracks().forEach(t => t.stop())
    }
  }, [camOn])

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream
    }
  }, [cameraStream, activeTab])

  // Broadcast local mic/cam/hand/status presence (and live video snapshot when camOn) to club peers
  useEffect(() => {
    if (!activeClub?.id) return
    const pushPresence = () => {
      const snapshot = camOn && cameraStream ? captureVideoSnapshot() : null
      db.updateClubPresence(activeClub.id, {
        micOn,
        camOn,
        handRaised,
        focusTag,
        snapshot
      })
    }
    const initTimer = setTimeout(pushPresence, 250)
    const syncTimer = setInterval(pushPresence, 2500)
    return () => {
      clearTimeout(initTimer)
      clearInterval(syncTimer)
    }
  }, [activeClub?.id, micOn, camOn, handRaised, focusTag, cameraStream, captureVideoSnapshot])

  useEffect(() => {
    const clubId = activeClub?.id
    return () => {
      if (clubId) {
        db.updateClubPresence(clubId, { micOn: false, camOn: false, handRaised: false, focusTag: 'Studying', snapshot: null })
      }
    }
  }, [activeClub?.id])

  const handleCreateClub = async (e) => {
    e.preventDefault()
    if (!newClubName.trim()) return
    try {
      const created = await db.createClub({
        name: newClubName,
        description: newClubDesc,
        owner_name: user?.name || 'Student'
      })
      window.dispatchEvent(new CustomEvent('studyclub:study-updated'))
      await reloadClubs()
      setActiveClub(created)
      setShowCreateModal(false)
      setNewClubName('')
      setNewClubDesc('')
      toast.success(`Created ${created.name}! Share code: ${created.join_code}`)
    } catch (err) {
      toast.error(err.message || 'Failed to create study club')
    }
  }

  const handleJoinClub = async (e) => {
    e.preventDefault()
    if (!joinCodeInput.trim()) return
    try {
      const joined = await db.joinClubByCode(joinCodeInput)
      await reloadClubs()
      setActiveClub(joined)
      await loadWorkspace(joined.id)
      setShowJoinModal(false)
      setJoinCodeInput('')
      toast.success(`Joined ${joined.name}!`)
    } catch (err) {
      toast.error(err.message || 'Invalid join code')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim() || !activeClub || sendingMsg) return
    setSendingMsg(true)
    try {
      const msg = await db.postClubMessage(activeClub.id, messageInput.trim())
      setMessages(prev => [...prev, msg])
      setMessageInput('')
    } catch (err) {
      toast.error(err.message || 'Failed to send message')
    } finally {
      setSendingMsg(false)
    }
  }

  const handleScratchpadChange = (val) => {
    setScratchpad(val)
    setPadSaveState('Saving...')
    if (padTimerRef.current) clearTimeout(padTimerRef.current)
    padTimerRef.current = setTimeout(async () => {
      if (!activeClub?.id) return
      try {
        await db.saveClubScratchpad(activeClub.id, val)
        setPadSaveState('Saved')
      } catch {
        setPadSaveState('Save failed')
      }
    }, 500)
  }

  const handleAddResource = async (e) => {
    e.preventDefault()
    if (!newResourceTitle.trim() || !activeClub) return
    try {
      const created = await db.addClubResource(activeClub.id, {
        title: newResourceTitle.trim(),
        tag: newResourceTag
      })
      setResources(prev => [created, ...prev])
      setNewResourceTitle('')
      toast.success('Shared resource added to club!')
    } catch (err) {
      toast.error(err.message || 'Failed to add resource')
    }
  }

  const handleDeleteResource = async (resourceId) => {
    if (!activeClub) return
    try {
      await db.deleteClubResource(activeClub.id, resourceId)
      setResources(prev => prev.filter(r => r.id !== resourceId))
      toast.success('Resource removed')
    } catch (err) {
      toast.error(err.message || 'Could not remove resource')
    }
  }

  const realMemberCount = members.length || activeClub?.member_count || 1
  const otherMembers = members.filter(m => m.id !== user?.id)

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      {/* ── HEADER & CLUB SELECTION BAR ── */}
      <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Collaborative Study Clubs</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Join live study rooms, chat with peers, share notes, and climb the club leaderboard together.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={() => setShowJoinModal(true)} className="btn btn-secondary">
              <Key size={16} /> Join via Code
            </button>
            <button type="button" onClick={() => setShowCreateModal(true)} className="btn btn-primary">
              <Plus size={16} /> Create Study Club
            </button>
          </div>
        </div>

        {/* Club Selector Chips */}
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
          {clubs.map((club) => {
            const isSelected = activeClub?.id === club.id
            return (
              <button
                key={club.id}
                type="button"
                onClick={() => setActiveClub(club)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 99,
                  background: isSelected ? 'var(--accent)' : 'var(--bg-primary)',
                  color: isSelected ? 'white' : 'var(--text-primary)',
                  border: '1px solid ' + (isSelected ? 'var(--accent)' : 'var(--border)'),
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <Users size={16} />
                {club.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── ACTIVE CLUB WORKSPACE ── */}
      {activeClub ? (
        <div className="card" style={{ padding: '1.75rem' }}>
          {/* Club Info Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{activeClub.name}</h2>
                <span className="badge badge-accent">Code: {activeClub.join_code}</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {activeClub.description || 'Collaborative study group'} • {realMemberCount} {realMemberCount === 1 ? 'Member' : 'Members'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyJoinCode(activeClub.join_code)}
              className="btn btn-secondary"
            >
              {copiedCode ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
              {copiedCode ? 'Copied!' : 'Copy Join Code'}
            </button>
          </div>

          {/* Workspace Tabs */}
          <div className="tabs-header">
            <button type="button" onClick={() => setActiveTab('room')} className={`tab-btn ${activeTab === 'room' ? 'active' : ''}`}>
              <Video size={16} style={{ display: 'inline', marginRight: 6 }} /> Virtual Study Room
            </button>
            <button type="button" onClick={() => setActiveTab('chat')} className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}>
              <MessageSquare size={16} style={{ display: 'inline', marginRight: 6 }} /> Group Chat ({messages.length})
            </button>
            <button type="button" onClick={() => setActiveTab('resources')} className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}>
              <BookOpen size={16} style={{ display: 'inline', marginRight: 6 }} /> Notes & Resources ({resources.length})
            </button>
            <button type="button" onClick={() => setActiveTab('leaderboard')} className={`tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`}>
              <Trophy size={16} style={{ display: 'inline', marginRight: 6 }} /> Club Leaderboard
            </button>
          </div>

          {/* ── TAB 1: VIRTUAL STUDY ROOM ── */}
          {activeTab === 'room' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1.25rem'
              }}>
                {/* Current User Tile */}
                <div style={{
                  height: 300,
                  background: camOn && cameraStream ? '#0F172A' : 'linear-gradient(135deg, #FCE7F3 0%, #FFFFFF 50%, #E0F2FE 100%)',
                  borderRadius: 'var(--radius-md)',
                  border: '2px solid var(--accent)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {camOn && cameraStream ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                      <img
                        src={user?.avatar}
                        alt={user?.name || 'You'}
                        style={{ width: 78, height: 78, borderRadius: '50%', border: '3px solid var(--accent)', boxShadow: 'var(--shadow-md)', objectFit: 'cover' }}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {camOn ? 'Connecting camera...' : 'Camera Off'}
                      </span>
                    </div>
                  )}

                  <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6 }}>
                    <span style={{ background: 'rgba(255,255,255,0.92)', padding: '3px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700, color: micOn ? '#059669' : 'var(--text-muted)', border: '1px solid var(--border)' }}>
                      {micOn ? 'Mic On' : 'Muted'}
                    </span>
                  </div>

                  <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(255,255,255,0.94)', padding: '4px 10px', borderRadius: 99, fontSize: '0.76rem', color: 'var(--text-primary)', fontWeight: 700, border: '1px solid var(--border)' }}>
                    {user?.name?.split(' ')[0] || 'You'} • {handRaised ? '✋ Hand Raised' : focusTag}
                  </div>
                </div>

                {/* Other Real Members of This Club */}
                {otherMembers.map((member) => (
                  <div
                    key={member.id}
                    style={{
                      height: 300,
                      background: member.cam_on && member.snapshot ? '#0F172A' : 'linear-gradient(135deg, #E0F2FE 0%, #FFFFFF 55%, #FCE7F3 100%)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-blue)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      overflow: 'hidden'
                    }}
                  >
                    {member.cam_on && member.snapshot ? (
                      <img
                        src={member.snapshot}
                        alt={`${member.name} live camera`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                      />
                    ) : (
                      <>
                        <img
                          src={member.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + encodeURIComponent(member.username || member.name)}
                          alt={member.name}
                          style={{ width: 78, height: 78, borderRadius: '50%', border: '3px solid var(--accent-2)', boxShadow: 'var(--shadow-md)', objectFit: 'cover' }}
                        />
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {member.cam_on ? 'Camera On' : 'Camera Off'} • {Number(member.total_hours || 0)}h studied
                        </div>
                      </>
                    )}

                    <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6 }}>
                      {member.cam_on && (
                        <span style={{ background: 'rgba(236, 72, 153, 0.92)', padding: '3px 8px', borderRadius: 99, fontSize: '0.7rem', fontWeight: 700, color: 'white' }}>
                          LIVE
                        </span>
                      )}
                      <span style={{ background: 'rgba(255,255,255,0.92)', padding: '3px 8px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 700, color: member.mic_on ? '#059669' : 'var(--text-muted)', border: '1px solid var(--border)' }}>
                        {member.mic_on ? 'Mic On' : 'Muted'}
                      </span>
                    </div>

                    <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(255,255,255,0.94)', padding: '4px 10px', borderRadius: 99, fontSize: '0.76rem', color: 'var(--text-primary)', fontWeight: 700, border: '1px solid var(--border-blue)' }}>
                      {member.name} • {member.hand_raised ? '✋ Hand Raised' : (member.focus_tag || 'Studying')}
                    </div>
                  </div>
                ))}

                {/* Invite Card when club has only 1 member */}
                {otherMembers.length === 0 && (
                  <div
                    style={{
                      height: 300,
                      background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px dashed var(--border-strong)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '1.25rem',
                      gap: 10
                    }}
                  >
                    <Users size={28} color="var(--accent)" />
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Invite Classmates to Join</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: 260 }}>
                      Share join code <strong>{activeClub.join_code}</strong> so friends appear here in your study room.
                    </div>
                    <button
                      type="button"
                      onClick={() => copyJoinCode(activeClub.join_code)}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.78rem', padding: '6px 12px', marginTop: 4 }}
                    >
                      {copiedCode ? <Check size={13} color="#10B981" /> : <Copy size={13} />}
                      {copiedCode ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                )}
              </div>

              {/* Room Controls Bar */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: 'var(--bg-secondary)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-blue)' }}>
                <button
                  type="button"
                  onClick={() => setMicOn(p => !p)}
                  className={`btn ${micOn ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {micOn ? <Mic size={16} /> : <MicOff size={16} />} {micOn ? 'Mic Unmuted' : 'Muted'}
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn(p => !p)}
                  className={`btn ${camOn ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {camOn ? <Video size={16} /> : <VideoOff size={16} />} {camOn ? 'Camera On' : 'Camera Off'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !handRaised
                    setHandRaised(next)
                    toast.success(next ? 'Hand raised!' : 'Hand lowered')
                  }}
                  className={`btn ${handRaised ? 'btn-primary' : 'btn-secondary'}`}
                >
                  ✋ {handRaised ? 'Lower Hand' : 'Raise Hand'}
                </button>
                <select
                  className="input"
                  value={focusTag}
                  onChange={(e) => setFocusTag(e.target.value)}
                  style={{ width: 'auto', minWidth: 135, padding: '8px 12px', fontSize: '0.84rem', fontWeight: 600 }}
                  title="Your study status"
                >
                  {FOCUS_TAGS.map(tag => (
                    <option key={tag} value={tag}>Status: {tag}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* ── TAB 2: GROUP CHAT ── */}
          {activeTab === 'chat' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: 420 }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: '1rem' }}>
                {messages.length === 0 ? (
                  <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No messages yet in <strong>{activeClub.name}</strong>. Say hello to start the discussion!
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <img
                        src={msg.sender_avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + encodeURIComponent(msg.sender_name || 'User')}
                        alt={msg.sender_name}
                        style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', maxWidth: '80%' }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', marginBottom: 2 }}>
                          <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{msg.sender_name}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>{msg.text}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 10 }}>
                <input
                  className="input"
                  placeholder={`Message ${activeClub.name}...`}
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                />
                <button type="submit" disabled={sendingMsg} className="btn btn-primary">
                  <Send size={16} /> {sendingMsg ? 'Sending...' : 'Send'}
                </button>
              </form>
            </div>
          )}

          {/* ── TAB 3: SHARED NOTES & STUDY RESOURCES ── */}
          {activeTab === 'resources' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {/* Collaborative Scratchpad */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>📝 Shared Club Scratchpad</h3>
                  <span className="badge badge-blue">{padSaveState}</span>
                </div>
                <textarea
                  className="input"
                  rows={10}
                  value={scratchpad}
                  onChange={(e) => handleScratchpadChange(e.target.value)}
                  placeholder="Write shared formulas, key definitions, or group study goals here..."
                  style={{ resize: 'vertical', lineHeight: 1.6, background: 'var(--bg-card-solid)' }}
                />
              </div>

              {/* Shared Study Resources List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>📚 Shared Study Materials</h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  {resources.length === 0 ? (
                    <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 12, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      No shared resources yet. Add a note, formula sheet, or study link below!
                    </div>
                  ) : (
                    resources.map((res) => (
                      <div
                        key={res.id}
                        style={{
                          padding: '0.9rem 1rem',
                          background: 'var(--bg-card-solid)',
                          borderRadius: '12px',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem', wordBreak: 'break-word' }}>{res.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            Added by {res.added_by}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <span className="badge badge-pink">{res.tag}</span>
                          {(res.user_id === user?.id || user?.role === 'admin') && (
                            <button
                              type="button"
                              onClick={() => handleDeleteResource(res.id)}
                              style={{ color: 'var(--text-muted)', padding: 4 }}
                              title="Remove resource"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddResource} style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <input
                    className="input"
                    style={{ flex: 1, minWidth: 180 }}
                    placeholder="Add a study link, book chapter, or topic..."
                    value={newResourceTitle}
                    onChange={(e) => setNewResourceTitle(e.target.value)}
                  />
                  <select
                    className="input"
                    value={newResourceTag}
                    onChange={(e) => setNewResourceTag(e.target.value)}
                    style={{ width: 'auto', minWidth: 96 }}
                  >
                    <option value="Note">Note</option>
                    <option value="Formula">Formula</option>
                    <option value="Practice">Practice</option>
                    <option value="Link">Link</option>
                  </select>
                  <button type="submit" className="btn btn-primary">
                    <Plus size={15} /> Share
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ── TAB 4: LEADERBOARD ── */}
          {activeTab === 'leaderboard' && (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {leaderboard.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No members ranked in this club yet.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  {leaderboard.map((item, idx) => (
                    <div
                      key={item.user_id}
                      className="card"
                      style={{
                        padding: '1.25rem',
                        textAlign: 'center',
                        background: idx === 0 ? 'var(--accent-soft)' : 'var(--bg-card)'
                      }}
                    >
                      <div style={{ position: 'relative', display: 'inline-block', marginBottom: 8 }}>
                        <img
                          src={item.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + encodeURIComponent(item.username || item.name)}
                          alt={item.name}
                          style={{ width: 56, height: 56, borderRadius: '50%', border: '3px solid var(--accent)', objectFit: 'cover' }}
                        />
                        <div style={{ position: 'absolute', top: -10, right: -10, background: 'var(--accent)', color: 'white', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem' }}>
                          #{idx + 1}
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1rem' }}>{item.name}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--accent-2)', fontWeight: 700, marginTop: 2 }}>
                        {item.total_hours} Focus Hours
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {item.pomodoros_completed} Pomodoros • {item.streak} {item.streak === 1 ? 'Day' : 'Days'} Streak
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <h3>No Study Club Selected</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Select a club from above or create a new one to start collaborating!</p>
        </div>
      )}

      {/* ── CREATE CLUB MODAL ── */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Create New Study Club</h3>
            <form onSubmit={handleCreateClub} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Club Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Neuroscience & Brain Mechanics"
                  value={newClubName}
                  onChange={e => setNewClubName(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Description & Goal</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Describe your study group goals..."
                  value={newClubDesc}
                  onChange={e => setNewClubDesc(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Create & Join</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── JOIN CLUB MODAL ── */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Join Study Club via Code</h3>
            <form onSubmit={handleJoinClub} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Enter Club Join Code</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. QUANTUM42"
                  value={joinCodeInput}
                  onChange={e => setJoinCodeInput(e.target.value)}
                  style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                <button type="button" onClick={() => setShowJoinModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Join Club</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
