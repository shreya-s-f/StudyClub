import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Users,
  BookOpen,
  CheckCircle2,
  Search,
  UserPlus,
  Trash2,
  ArrowUpDown,
  Download,
  RefreshCw,
  Megaphone,
  Radio,
  Clock,
  X,
  GraduationCap,
  Eye,
  Edit3,
  BarChart3,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  Check
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { adminApi } from '../services/adminApi'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const {
    user,
    checkUsernameAvailability,
    refreshAnnouncements
  } = useAuth()

  // Navigation & loading states
  const [activeTab, setActiveTab] = useState('users') // 'users' | 'clubs' | 'announcements' | 'audit' | 'analytics'
  const [loadingData, setLoadingData] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Real backend data states
  const [dashboardStats, setDashboardStats] = useState(null)
  const [usersList, setUsersList] = useState([])
  const [clubsList, setClubsList] = useState([])
  const [announcementsList, setAnnouncementsList] = useState([])
  const [auditLogsData, setAuditLogsData] = useState({
    logs: [],
    pagination: { page: 1, limit: 15, total: 0, totalPages: 1 },
    filters: { actions: [], admins: [] }
  })
  const [analyticsData, setAnalyticsData] = useState(null)

  // Filters
  const [userSearch, setUserSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clubSearch, setClubSearch] = useState('')
  const [clubStatusFilter, setClubStatusFilter] = useState('all')

  // Audit Log Filters & Pagination
  const [auditSearch, setAuditSearch] = useState('')
  const [auditActionFilter, setAuditActionFilter] = useState('all')
  const [auditAdminFilter, setAuditAdminFilter] = useState('all')
  const [auditDateFilter, setAuditDateFilter] = useState('')
  const [auditPage, setAuditPage] = useState(1)

  // New Admin Creation Modal
  const [showNewAdminModal, setShowNewAdminModal] = useState(false)
  const [newAdminName, setNewAdminName] = useState('')
  const [newAdminUsername, setNewAdminUsername] = useState('')
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [newAdminPassword, setNewAdminPassword] = useState('')
  const [newAdminDepartment, setNewAdminDepartment] = useState('Platform Operations')
  const [newAdminPasscode, setNewAdminPasscode] = useState('')
  const [adminUsernameStatus, setAdminUsernameStatus] = useState(null)

  // User Details & Suspension Reason Modals
  const [selectedUserDetail, setSelectedUserDetail] = useState(null)
  const [suspendTargetUser, setSuspendTargetUser] = useState(null)
  const [suspendReason, setSuspendReason] = useState('')

  // Club Details & New Club Modals
  const [selectedClubDetail, setSelectedClubDetail] = useState(null)
  const [showNewClubModal, setShowNewClubModal] = useState(false)
  const [newClubName, setNewClubName] = useState('')
  const [newClubDesc, setNewClubDesc] = useState('')

  // Announcements Form & Edit Modal
  const [annTitle, setAnnTitle] = useState('')
  const [annMessage, setAnnMessage] = useState('')
  const [annType, setAnnType] = useState('info')
  const [annAudience, setAnnAudience] = useState('All Users')
  const [annTargetClubId, setAnnTargetClubId] = useState('')
  const [editingAnn, setEditingAnn] = useState(null)

  // Fetch audit logs with current filters/pagination
  const fetchAuditLogs = useCallback(async (pageOverride) => {
    try {
      const data = await adminApi.getAuditLogs({
        search: auditSearch,
        action: auditActionFilter,
        admin: auditAdminFilter,
        date: auditDateFilter,
        page: pageOverride ?? auditPage,
        limit: 15
      })
      setAuditLogsData(data)
    } catch (err) {
      toast.error(err.message || 'Unable to load audit logs.')
    }
  }, [auditSearch, auditActionFilter, auditAdminFilter, auditDateFilter, auditPage])

  // Load all platform data from backend APIs
  const loadPlatformData = useCallback(async () => {
    setLoadingData(true)
    setLoadError('')
    try {
      const [dashRes, usersRes, clubsRes, annRes, analyticsRes, auditRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers({ search: userSearch, role: roleFilter, status: statusFilter }),
        adminApi.getStudyClubs({ search: clubSearch, status: clubStatusFilter }),
        adminApi.getAnnouncements(),
        adminApi.getAnalytics(),
        adminApi.getAuditLogs({
          search: auditSearch,
          action: auditActionFilter,
          admin: auditAdminFilter,
          date: auditDateFilter,
          page: auditPage,
          limit: 15
        })
      ])

      setDashboardStats(dashRes)
      setUsersList(usersRes.users || [])
      setClubsList(clubsRes.clubs || [])
      setAnnouncementsList(annRes.announcements || [])
      setAnalyticsData(analyticsRes)
      setAuditLogsData(auditRes)
    } catch (err) {
      const msg = err.message || 'Unable to load data. Try again.'
      setLoadError(msg)
      toast.error(msg)
    } finally {
      setLoadingData(false)
    }
  }, [userSearch, roleFilter, statusFilter, clubSearch, clubStatusFilter, auditSearch, auditActionFilter, auditAdminFilter, auditDateFilter, auditPage])

  useEffect(() => {
    loadPlatformData()
    const interval = setInterval(() => {
      loadPlatformData()
    }, 15000)
    const onFocus = () => loadPlatformData()
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', onFocus)
    }
  }, [])

  // Refetch users when user filters change
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await adminApi.getUsers({ search: userSearch, role: roleFilter, status: statusFilter })
        setUsersList(res.users || [])
      } catch {
        // handled on manual refresh
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [userSearch, roleFilter, statusFilter])

  // Refetch clubs when club filters change
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const res = await adminApi.getStudyClubs({ search: clubSearch, status: clubStatusFilter })
        setClubsList(res.clubs || [])
      } catch {
        // handled on manual refresh
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [clubSearch, clubStatusFilter])

  // Refetch audit logs when audit filters/page change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAuditLogs()
    }, 200)
    return () => clearTimeout(timer)
  }, [fetchAuditLogs])

  // Check unique username availability in real-time for new admin modal
  useEffect(() => {
    if (!newAdminUsername.trim()) {
      setAdminUsernameStatus(null)
      return
    }
    const timer = setTimeout(async () => {
      const res = await checkUsernameAvailability(newAdminUsername)
      setAdminUsernameStatus(res)
    }, 250)
    return () => clearTimeout(timer)
  }, [newAdminUsername, checkUsernameAvailability])

  // Handle Create Admin (Authorized Admin Only)
  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    if (!adminUsernameStatus?.available) {
      toast.error(adminUsernameStatus?.message || 'Please provide a valid unique username.')
      return
    }
    try {
      await adminApi.createAdmin({
        name: newAdminName,
        username: newAdminUsername,
        email: newAdminEmail,
        password: newAdminPassword,
        department: newAdminDepartment,
        adminPasscode: newAdminPasscode
      })
      toast.success(`🎉 Administrator @${newAdminUsername.replace(/^@/, '')} registered successfully!`)
      setShowNewAdminModal(false)
      setNewAdminName('')
      setNewAdminUsername('')
      setNewAdminEmail('')
      setNewAdminPassword('')
      setNewAdminPasscode('')
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  // View User Details
  const handleViewUserDetails = async (targetUser) => {
    try {
      const data = await adminApi.getUserById(targetUser.id)
      setSelectedUserDetail(data)
    } catch (err) {
      toast.error(err.message || 'Unable to load user details.')
    }
  }

  // Handle Delete User
  const handleDeleteUser = async (targetUser) => {
    if (targetUser.id === user?.id) {
      toast.error('You cannot delete your own logged-in admin account!')
      return
    }
    if (window.confirm(`Are you sure you want to permanently delete user "${targetUser.name}" (@${targetUser.username})?`)) {
      try {
        await adminApi.deleteUser(targetUser.id)
        toast.success(`User @${targetUser.username} removed.`)
        loadPlatformData()
      } catch (err) {
        toast.error(err.message)
      }
    }
  }

  // Handle Toggle Role (Promote / Demote)
  const handleToggleRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'student' : 'admin'
    const confirmMsg = nextRole === 'admin'
      ? `Promote "${targetUser.name}" (@${targetUser.username}) to Administrator?`
      : `Demote "${targetUser.name}" (@${targetUser.username}) to Student?`

    if (window.confirm(confirmMsg)) {
      try {
        if (nextRole === 'admin') {
          await adminApi.promoteUser(targetUser.id)
        } else {
          await adminApi.demoteUser(targetUser.id)
        }
        toast.success(`Updated @${targetUser.username} to ${nextRole.toUpperCase()}`)
        loadPlatformData()
      } catch (err) {
        toast.error(err.message)
      }
    }
  }

  // Handle Suspend / Activate User
  const handleToggleStatus = async (targetUser) => {
    if (targetUser.status === 'suspended') {
      if (window.confirm(`Reactivate account for "${targetUser.name}" (@${targetUser.username})?`)) {
        try {
          await adminApi.activateUser(targetUser.id)
          toast.success(`Account @${targetUser.username} reactivated.`)
          loadPlatformData()
        } catch (err) {
          toast.error(err.message)
        }
      }
    } else {
      setSuspendTargetUser(targetUser)
      setSuspendReason('')
    }
  }

  const handleConfirmSuspend = async (e) => {
    e.preventDefault()
    if (!suspendTargetUser) return
    try {
      await adminApi.suspendUser(suspendTargetUser.id, suspendReason)
      toast.success(`User @${suspendTargetUser.username} suspended.`)
      setSuspendTargetUser(null)
      setSuspendReason('')
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Study Club Actions
  const handleViewClubDetails = async (club) => {
    try {
      const data = await adminApi.getStudyClubById(club.id)
      setSelectedClubDetail(data)
    } catch (err) {
      toast.error(err.message || 'Unable to load study club details.')
    }
  }

  const handleApproveClub = async (club) => {
    try {
      await adminApi.approveStudyClub(club.id)
      toast.success(`Study Club "${club.name}" approved & active.`)
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSuspendClub = async (club) => {
    const actionLabel = club.status === 'suspended' ? 'reactivate' : 'suspend'
    if (window.confirm(`Are you sure you want to ${actionLabel} study club "${club.name}"?`)) {
      try {
        await adminApi.suspendStudyClub(club.id)
        toast.success(`Study Club "${club.name}" ${actionLabel}d.`)
        loadPlatformData()
      } catch (err) {
        toast.error(err.message)
      }
    }
  }

  const handleDeleteClub = async (clubId, clubName) => {
    if (window.confirm(`Archive and disband study club "${clubName}"? (Soft delete preserves historical logs)`)) {
      try {
        await adminApi.deleteStudyClub(clubId, false)
        toast.success(`Study Club "${clubName}" disbanded.`)
        loadPlatformData()
      } catch (err) {
        toast.error('Failed to disband club: ' + err.message)
      }
    }
  }

  const handleCreateClub = async (e) => {
    e.preventDefault()
    if (!newClubName.trim()) return
    try {
      await adminApi.createStudyClub({
        name: newClubName.trim(),
        description: newClubDesc.trim()
      })
      toast.success(`Created Study Club "${newClubName}"!`)
      setShowNewClubModal(false)
      setNewClubName('')
      setNewClubDesc('')
      loadPlatformData()
    } catch (err) {
      toast.error('Failed to create club: ' + err.message)
    }
  }

  // Announcements Actions
  const handlePostAnnouncement = async (e) => {
    e.preventDefault()
    if (!annTitle.trim() || !annMessage.trim()) {
      toast.error('Please enter an announcement title and message.')
      return
    }
    try {
      await adminApi.createAnnouncement({
        title: annTitle,
        message: annMessage,
        type: annType,
        targetAudience: annAudience,
        targetClubId: annAudience === 'Specific Study Club' ? annTargetClubId : null
      })
      toast.success('Broadcast announcement published!')
      setAnnTitle('')
      setAnnMessage('')
      setAnnAudience('All Users')
      setAnnTargetClubId('')
      await refreshAnnouncements()
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSaveEditAnnouncement = async (e) => {
    e.preventDefault()
    if (!editingAnn) return
    try {
      await adminApi.updateAnnouncement(editingAnn.id, {
        title: editingAnn.title,
        message: editingAnn.message,
        type: editingAnn.type,
        targetAudience: editingAnn.targetAudience,
        targetClubId: editingAnn.targetClubId,
        active: editingAnn.active
      })
      toast.success('Announcement updated!')
      setEditingAnn(null)
      await refreshAnnouncements()
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleToggleAnnouncement = async (id) => {
    try {
      await adminApi.toggleAnnouncement(id)
      await refreshAnnouncements()
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return
    try {
      await adminApi.deleteAnnouncement(id)
      toast.success('Announcement deleted.')
      await refreshAnnouncements()
      loadPlatformData()
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Safe Export Platform Report (JSON from Backend — no passwords/tokens)
  const handleExportData = async () => {
    try {
      const exportPayload = await adminApi.exportData()
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2))
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', dataStr)
      downloadAnchor.setAttribute('download', `studyclub_admin_export_${new Date().toISOString().split('T')[0]}.json`)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()
      toast.success('Admin platform report downloaded successfully.')
    } catch (err) {
      toast.error(err.message || 'Failed to export admin report.')
    }
  }

  // Summary Metrics from Real DB
  const totalAccounts = dashboardStats?.accounts?.total ?? usersList.length
  const adminCount = dashboardStats?.accounts?.adminCount ?? usersList.filter(u => u.role === 'admin').length
  const studentCount = dashboardStats?.accounts?.studentCount ?? usersList.filter(u => u.role !== 'admin').length
  const totalClubs = dashboardStats?.studyClubs?.total ?? clubsList.length
  const activeClubsCount = dashboardStats?.studyClubs?.activeClubs ?? clubsList.filter(c => c.status === 'active').length
  const totalClubMembers = dashboardStats?.studyClubs?.totalMembers ?? 0
  const totalTasks = dashboardStats?.tasks?.total ?? 0
  const completedTasks = dashboardStats?.tasks?.completed ?? 0
  const completionRate = dashboardStats?.tasks?.completionRate ?? 0
  const activeBroadcastsCount = dashboardStats?.broadcasts?.active ?? announcementsList.filter(a => a.active).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      {/* ── HEADER BANNER ── */}
      <div
        className="card"
        style={{
          padding: '2rem',
          background: 'var(--gradient-soft)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'var(--gradient-brand)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            <ShieldCheck size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
              <span className="badge badge-accent" style={{ fontWeight: 800 }}>ADMIN PORTAL</span>
              <span className="badge badge-purple" style={{ fontWeight: 700 }}>
                Logged in: @{user?.username || 'admin'}
              </span>
              <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-2)' }} />
                Platform Operational
              </span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: 0 }}>
              System Administration & Oversight Console
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
              Manage registered users, unique credentials, study clubs moderation, announcements, and audit trails.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link
            to="/guide"
            className="btn btn-secondary"
            title="Read Complete Project Documentation"
          >
            <BookOpen size={15} color="var(--accent)" /> Project Guide
          </Link>
          <button
            type="button"
            onClick={loadPlatformData}
            disabled={loadingData}
            className="btn btn-secondary"
            title="Reload latest records"
          >
            <RefreshCw size={15} className={loadingData ? 'spin' : ''} /> {loadingData ? 'Loading...' : 'Refresh Data'}
          </button>
          <button
            type="button"
            onClick={handleExportData}
            className="btn btn-secondary"
            title="Download full JSON export"
          >
            <Download size={15} /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => setShowNewAdminModal(true)}
            className="btn btn-primary"
            style={{ fontWeight: 700 }}
          >
            <UserPlus size={16} /> Register New Admin
          </button>
        </div>
      </div>

      {/* ── ERROR BANNER ── */}
      {loadError && (
        <div
          className="card"
          style={{
            padding: '1rem 1.25rem',
            border: '1px solid rgba(230, 57, 70, 0.35)',
            background: 'rgba(230, 57, 70, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#E63946', fontWeight: 600 }}>
            <AlertCircle size={18} />
            <span>Unable to load data. Try again. ({loadError})</span>
          </div>
          <button type="button" onClick={loadPlatformData} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
            Retry
          </button>
        </div>
      )}

      {/* ── KEY PLATFORM METRICS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Accounts</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{loadingData && !dashboardStats ? '...' : totalAccounts}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {adminCount} Admins • {studentCount} Students
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent-2-soft)', color: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Study Clubs</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{loadingData && !dashboardStats ? '...' : totalClubs}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {activeClubsCount} active • {totalClubMembers} members
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent-3-soft)', color: 'var(--accent-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Task Completion</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{loadingData && !dashboardStats ? '...' : `${completionRate}%`}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {completedTasks} of {totalTasks} tasks finished
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(232, 82, 26, 0.1)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Radio size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Active Broadcasts</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              {loadingData && !dashboardStats ? '...' : activeBroadcastsCount}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              System announcements
            </div>
          </div>
        </div>
      </div>

      {/* ── TABS NAVIGATION ── */}
      <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid var(--border)', paddingBottom: 10, overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
            background: activeTab === 'users' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'users' ? 'white' : 'var(--text-primary)',
            boxShadow: activeTab === 'users' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <Users size={16} /> User & Access Management ({usersList.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('clubs')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
            background: activeTab === 'clubs' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'clubs' ? 'white' : 'var(--text-primary)',
            boxShadow: activeTab === 'clubs' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <BookOpen size={16} /> Study Clubs Moderation ({clubsList.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('announcements')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
            background: activeTab === 'announcements' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'announcements' ? 'white' : 'var(--text-primary)',
            boxShadow: activeTab === 'announcements' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <Megaphone size={16} /> Broadcasts & Announcements ({announcementsList.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
            background: activeTab === 'audit' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'audit' ? 'white' : 'var(--text-primary)',
            boxShadow: activeTab === 'audit' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <Clock size={16} /> Security Audit Logs ({auditLogsData.pagination.total})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
            background: activeTab === 'analytics' ? 'var(--accent)' : 'transparent',
            color: activeTab === 'analytics' ? 'white' : 'var(--text-primary)',
            boxShadow: activeTab === 'analytics' ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <BarChart3 size={16} /> Platform Analytics
        </button>
      </div>

      {/* ── TAB 1: USER & ACCESS MANAGEMENT ── */}
      {activeTab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            className="card"
            style={{
              padding: '1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', flex: 1, minWidth: 280 }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search by name, @username, email, or major..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>

              <select
                className="input"
                style={{ width: 'auto', minWidth: 140 }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins Only</option>
                <option value="student">Students Only</option>
              </select>

              <select
                className="input"
                style={{ width: 'auto', minWidth: 140 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Showing <strong>{usersList.length}</strong> accounts
              </span>
            </div>
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>User Profile</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Unique Username</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Email Address</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Role</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Department / Major</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Status</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingData && usersList.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Loading...
                    </td>
                  </tr>
                ) : usersList.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  usersList.map((u) => {
                    const isAdmin = u.role === 'admin'
                    const isSelf = u.id === user?.id
                    const isPrimary = u.isPrimaryAdmin
                    const isSuspended = u.status === 'suspended'

                    return (
                      <tr
                        key={u.id}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          background: isSuspended ? 'rgba(255, 77, 77, 0.04)' : 'transparent',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img
                              src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.id}`}
                              alt={u.name}
                              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border)' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                {u.name}
                                {isSelf && (
                                  <span className="badge" style={{ fontSize: '0.65rem', background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                                    YOU
                                  </span>
                                )}
                                {isPrimary && (
                                  <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                                    PRIMARY
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Level {u.level || 1} • {u.streak || 1} Day Streak
                              </div>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>
                            @{u.username}
                          </span>
                        </td>

                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                          {u.email}
                        </td>

                        <td style={{ padding: '14px 16px' }}>
                          {isAdmin ? (
                            <span className="badge" style={{ background: '#FF4D4D', color: '#fff', gap: 4 }}>
                              <ShieldCheck size={12} /> ADMIN
                            </span>
                          ) : (
                            <span className="badge badge-green" style={{ gap: 4 }}>
                              <GraduationCap size={12} /> Student
                            </span>
                          )}
                        </td>

                        <td style={{ padding: '14px 16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {u.department || u.major || 'Computer Science'}
                        </td>

                        <td style={{ padding: '14px 16px' }}>
                          {isSuspended ? (
                            <span className="badge" style={{ background: '#FFEBEB', color: '#D90429', gap: 4 }}>
                              Suspended
                            </span>
                          ) : (
                            <span className="badge badge-green" style={{ gap: 4 }}>
                              Active
                            </span>
                          )}
                        </td>

                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() => handleViewUserDetails(u)}
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                              title="View User Details"
                            >
                              <Eye size={12} /> Details
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleRole(u)}
                              disabled={isSelf || isPrimary}
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                              title={isPrimary ? 'Primary Admin role is protected' : (isAdmin ? 'Demote to Student' : 'Promote to Administrator')}
                            >
                              <ArrowUpDown size={12} /> {isAdmin ? 'Demote' : 'Promote'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(u)}
                              disabled={isSelf || isPrimary}
                              className="btn btn-secondary"
                              style={{
                                padding: '6px 10px',
                                fontSize: '0.75rem',
                                color: isSuspended ? 'var(--accent-2)' : 'var(--text-muted)'
                              }}
                              title={isSuspended ? 'Reactivate User' : 'Suspend User'}
                            >
                              {isSuspended ? 'Activate' : 'Suspend'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              disabled={isSelf || isPrimary}
                              style={{
                                padding: '6px 8px',
                                borderRadius: 6,
                                color: (isSelf || isPrimary) ? 'var(--border)' : '#E63946',
                                background: 'transparent',
                                cursor: (isSelf || isPrimary) ? 'not-allowed' : 'pointer'
                              }}
                              title={(isSelf || isPrimary) ? 'Protected account' : 'Permanently Delete User'}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 2: STUDY CLUBS MODERATION ── */}
      {activeTab === 'clubs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            className="card"
            style={{
              padding: '1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', flex: 1, minWidth: 260 }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search clubs by name, code, or owner..."
                  value={clubSearch}
                  onChange={(e) => setClubSearch(e.target.value)}
                />
              </div>

              <select
                className="input"
                style={{ width: 'auto', minWidth: 140 }}
                value={clubStatusFilter}
                onChange={(e) => setClubStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowNewClubModal(true)}
              className="btn btn-primary"
            >
              <BookOpen size={16} /> Create Study Club
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
            {clubsList.length === 0 ? (
              <div className="card" style={{ padding: '3rem', gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)' }}>
                No study clubs found matching your search.
              </div>
            ) : (
              clubsList.map((club) => {
                const isSuspended = club.status === 'suspended'
                const isPending = club.status === 'pending'
                return (
                  <div
                    key={club.id}
                    className="card"
                    style={{
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      opacity: isSuspended ? 0.78 : 1
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{club.name}</h3>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          Owner: <strong>{club.owner_name || 'Admin'}</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span className="badge badge-accent" style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.75rem' }}>
                          CODE: {club.join_code}
                        </span>
                        <span
                          className={`badge ${isSuspended ? '' : 'badge-green'}`}
                          style={{
                            fontSize: '0.7rem',
                            background: isSuspended ? '#FFEBEB' : isPending ? '#FFF4E5' : undefined,
                            color: isSuspended ? '#D90429' : isPending ? '#D97706' : undefined
                          }}
                        >
                          {(club.status || 'active').toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', flex: 1 }}>
                      {club.description || 'No description provided.'}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Users size={14} /> {club.member_count || 0} Members
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => handleViewClubDetails(club)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        >
                          <Eye size={13} /> Members
                        </button>

                        {isPending && (
                          <button
                            type="button"
                            onClick={() => handleApproveClub(club)}
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.75rem', color: 'var(--accent-2)' }}
                          >
                            <Check size={13} /> Approve
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleSuspendClub(club)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        >
                          {isSuspended ? <PlayCircle size={13} /> : <PauseCircle size={13} />}
                          {isSuspended ? 'Activate' : 'Suspend'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteClub(club.id, club.name)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.75rem', color: '#E63946' }}
                        >
                          <Trash2 size={13} /> Disband
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* ── TAB 3: BROADCASTS & ANNOUNCEMENTS ── */}
      {activeTab === 'announcements' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Megaphone size={20} color="var(--accent)" /> Broadcast New Announcement
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Publish platform banners and notifications targeted to students, admins, or specific study clubs.
            </p>

            <form onSubmit={handlePostAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="label">Announcement Headline</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Scheduled Maintenance or New Midterm Study Sprints"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Announcement Message</label>
                <textarea
                  className="input"
                  rows={3}
                  required
                  placeholder="Details about upcoming platform features, exam review sessions, or updates..."
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="label">Target Audience</label>
                  <select
                    className="input"
                    value={annAudience}
                    onChange={(e) => setAnnAudience(e.target.value)}
                  >
                    <option value="All Users">All Users</option>
                    <option value="Students">Students</option>
                    <option value="Admins">Admins</option>
                    <option value="Specific Study Club">Specific Study Club</option>
                  </select>
                </div>

                {annAudience === 'Specific Study Club' && (
                  <div>
                    <label className="label">Select Club</label>
                    <select
                      className="input"
                      required
                      value={annTargetClubId}
                      onChange={(e) => setAnnTargetClubId(e.target.value)}
                    >
                      <option value="">Choose a club...</option>
                      {clubsList.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="label">Urgency & Style</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setAnnType('info')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: annType === 'info' ? 'var(--accent-soft)' : 'transparent',
                      color: annType === 'info' ? 'var(--accent)' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8rem'
                    }}
                  >
                    Information
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnnType('warning')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: annType === 'warning' ? '#FFF4E5' : 'transparent',
                      color: annType === 'warning' ? '#D97706' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8rem'
                    }}
                  >
                    Warning
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnnType('success')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: annType === 'success' ? 'var(--accent-2-soft)' : 'transparent',
                      color: annType === 'success' ? 'var(--accent-2)' : 'var(--text-secondary)',
                      fontWeight: 700,
                      fontSize: '0.8rem'
                    }}
                  >
                    Success
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>
                <Megaphone size={16} /> Publish Broadcast
              </button>
            </form>
          </div>

          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Broadcast History ({announcementsList.length})</h3>

            {announcementsList.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>
                No platform announcements created yet.
              </div>
            ) : (
              announcementsList.map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: a.active ? 'var(--bg-secondary)' : 'rgba(0,0,0,0.02)',
                    opacity: a.active ? 1 : 0.65
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{a.title}</div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                        {a.targetAudience || 'All Users'}
                      </span>
                      <span className={`badge ${a.active ? 'badge-green' : 'badge-accent'}`} style={{ fontSize: '0.7rem' }}>
                        {a.active ? 'LIVE' : 'INACTIVE'}
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                    {a.message}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      By @{a.createdBy} • {new Date(a.createdAt).toLocaleDateString()}
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setEditingAnn({ ...a })}
                        className="btn btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAnnouncement(a.id)}
                        className="btn btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        {a.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAnnouncement(a.id)}
                        style={{ color: '#E63946', background: 'transparent', cursor: 'pointer', padding: '4px' }}
                        title="Delete Announcement"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── TAB 4: SECURITY AUDIT LOGS (IMMUTABLE) ── */}
      {activeTab === 'audit' && (
        <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Administrative Audit & Security Trail</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Immutable log recording logins, failed attempts, credential actions, role elevations, and moderations.
              </p>
            </div>
            <span className="badge badge-purple">Immutable Security Log</span>
          </div>

          {/* Audit Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 34 }}
                placeholder="Search logs by action, actor, or description..."
                value={auditSearch}
                onChange={(e) => { setAuditSearch(e.target.value); setAuditPage(1) }}
              />
            </div>

            <select
              className="input"
              style={{ width: 'auto', minWidth: 160 }}
              value={auditActionFilter}
              onChange={(e) => { setAuditActionFilter(e.target.value); setAuditPage(1) }}
            >
              <option value="all">All Actions</option>
              {(auditLogsData.filters?.actions || []).map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>

            <select
              className="input"
              style={{ width: 'auto', minWidth: 150 }}
              value={auditAdminFilter}
              onChange={(e) => { setAuditAdminFilter(e.target.value); setAuditPage(1) }}
            >
              <option value="all">All Actors</option>
              {(auditLogsData.filters?.admins || []).map((adm) => (
                <option key={adm} value={adm}>@{adm}</option>
              ))}
            </select>

            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={auditDateFilter}
              onChange={(e) => { setAuditDateFilter(e.target.value); setAuditPage(1) }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {auditLogsData.logs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                No matching audit events found.
              </div>
            ) : (
              auditLogsData.logs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '12px 16px',
                    borderRadius: 10,
                    background: log.status === 'failed' ? 'rgba(230, 57, 70, 0.06)' : 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                      className="badge"
                      style={{
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        background: log.status === 'failed' ? '#FFEBEB' : log.status === 'warning' ? '#FFF4E5' : 'var(--accent-soft)',
                        color: log.status === 'failed' ? '#D90429' : log.status === 'warning' ? '#D97706' : 'var(--accent)'
                      }}
                    >
                      {log.action}
                    </span>
                    <span style={{ color: 'var(--text-primary)' }}>{log.description || log.details}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    <span>By: @{log.performedBy || log.actor}</span>
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {auditLogsData.pagination.totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Page {auditLogsData.pagination.page} of {auditLogsData.pagination.totalPages} ({auditLogsData.pagination.total} events)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={auditLogsData.pagination.page <= 1}
                  onClick={() => setAuditPage(p => Math.max(1, p - 1))}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={auditLogsData.pagination.page >= auditLogsData.pagination.totalPages}
                  onClick={() => setAuditPage(p => p + 1)}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 5: REAL PLATFORM ANALYTICS ── */}
      {activeTab === 'analytics' && analyticsData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>New Users (7d)</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4 }}>{analyticsData.summary.newUsersLast7Days}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{analyticsData.summary.activeUsers} active accounts</div>
            </div>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Active Study Clubs</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4 }}>{analyticsData.summary.activeStudyClubs}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>of {analyticsData.summary.totalStudyClubs} total clubs</div>
            </div>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Study Hours</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4 }}>{analyticsData.summary.totalStudyHours}h</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{analyticsData.summary.totalPomodoros} Pomodoros completed</div>
            </div>
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Notes & Resources</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4 }}>{analyticsData.summary.totalResources}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{analyticsData.summary.totalAnnouncements} announcements</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem' }}>User Registrations by Date</h3>
              {analyticsData.charts.userGrowth.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No registration data yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {analyticsData.charts.userGrowth.map((pt) => {
                    const maxVal = Math.max(...analyticsData.charts.userGrowth.map(p => p.count), 1)
                    const pct = Math.round((pt.count / maxVal) * 100)
                    return (
                      <div key={pt.date} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem' }}>
                        <span style={{ width: 88, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{pt.date}</span>
                        <div style={{ flex: 1, height: 10, background: 'var(--bg-secondary)', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'var(--gradient-brand)', borderRadius: 99 }} />
                        </div>
                        <span style={{ width: 28, textAlign: 'right', fontWeight: 700 }}>{pt.count}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '1rem' }}>Study Club Activity</h3>
              {analyticsData.charts.clubActivity.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No study clubs yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {analyticsData.charts.clubActivity.map((c) => {
                    const maxMem = Math.max(...analyticsData.charts.clubActivity.map(x => x.members), 1)
                    const pct = Math.round((c.members / maxMem) * 100)
                    return (
                      <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontWeight: 700 }}>{c.name}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{c.members} members • {c.tasks} tasks • {c.resources} notes</span>
                        </div>
                        <div style={{ height: 8, background: 'var(--bg-secondary)', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent-2)', borderRadius: 99 }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: USER DETAILS ── */}
      {selectedUserDetail && (
        <div className="modal-overlay" onClick={() => setSelectedUserDetail(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>User Profile Details</h3>
              <button type="button" onClick={() => setSelectedUserDetail(null)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1rem' }}>
              <img
                src={selectedUserDetail.user.avatar}
                alt={selectedUserDetail.user.name}
                style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{selectedUserDetail.user.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--accent)', fontFamily: 'monospace' }}>@{selectedUserDetail.user.username}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{selectedUserDetail.user.email}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem', marginBottom: '1rem' }}>
              <div className="card" style={{ padding: '0.75rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Role / Status</div>
                <div style={{ fontWeight: 700 }}>{selectedUserDetail.user.role.toUpperCase()} • {selectedUserDetail.user.status}</div>
              </div>
              <div className="card" style={{ padding: '0.75rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Department / Major</div>
                <div style={{ fontWeight: 700 }}>{selectedUserDetail.user.department || selectedUserDetail.user.major || 'N/A'}</div>
              </div>
            </div>
            {selectedUserDetail.user.suspensionReason && (
              <div style={{ padding: '0.75rem', borderRadius: 10, background: '#FFEBEB', color: '#D90429', fontSize: '0.8rem', marginBottom: '1rem' }}>
                <strong>Suspension Reason:</strong> {selectedUserDetail.user.suspensionReason}
              </div>
            )}
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
              Study Clubs ({selectedUserDetail.memberships?.length || 0})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: '1rem' }}>
              {(selectedUserDetail.memberships || []).length === 0 ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Not a member of any clubs.</span>
              ) : (
                selectedUserDetail.memberships.map((m) => (
                  <span key={m.id} className="badge badge-accent">{m.name} ({m.club_role})</span>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: SUSPEND USER REASON ── */}
      {suspendTargetUser && (
        <div className="modal-overlay" onClick={() => setSuspendTargetUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Suspend Account @{suspendTargetUser.username}</h3>
              <button type="button" onClick={() => setSuspendTargetUser(null)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleConfirmSuspend} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Suspension Reason (recorded in Audit Log)</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Optional reason for suspending this account..."
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setSuspendTargetUser(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, background: '#E63946' }}>
                  Confirm Suspend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: CLUB DETAILS & MEMBERS ── */}
      {selectedClubDetail && (
        <div className="modal-overlay" onClick={() => setSelectedClubDetail(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{selectedClubDetail.club.name}</h3>
              <button type="button" onClick={() => setSelectedClubDetail(null)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              {selectedClubDetail.club.description || 'No description provided.'}
            </p>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>
              Members ({selectedClubDetail.members?.length || 0})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
              {(selectedClubDetail.members || []).length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No members in this club yet.</div>
              ) : (
                selectedClubDetail.members.map((m) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: 'var(--bg-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={m.avatar} alt={m.name} style={{ width: 28, height: 28, borderRadius: '50%' }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{m.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>@{m.username}</div>
                      </div>
                    </div>
                    <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>{m.club_role}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT ANNOUNCEMENT ── */}
      {editingAnn && (
        <div className="modal-overlay" onClick={() => setEditingAnn(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Edit Announcement</h3>
              <button type="button" onClick={() => setEditingAnn(null)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveEditAnnouncement} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Headline</label>
                <input
                  className="input"
                  required
                  value={editingAnn.title}
                  onChange={(e) => setEditingAnn({ ...editingAnn, title: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea
                  className="input"
                  rows={3}
                  required
                  value={editingAnn.message}
                  onChange={(e) => setEditingAnn({ ...editingAnn, message: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Target Audience</label>
                <select
                  className="input"
                  value={editingAnn.targetAudience || 'All Users'}
                  onChange={(e) => setEditingAnn({ ...editingAnn, targetAudience: e.target.value })}
                >
                  <option value="All Users">All Users</option>
                  <option value="Students">Students</option>
                  <option value="Admins">Admins</option>
                  <option value="Specific Study Club">Specific Study Club</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setEditingAnn(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: REGISTER NEW ADMIN ── */}
      {showNewAdminModal && (
        <div className="modal-overlay" onClick={() => setShowNewAdminModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create New Administrator</h3>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Requires unique username & password</div>
                </div>
              </div>
              <button type="button" onClick={() => setShowNewAdminModal(false)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Admin Full Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Jordan Matthews"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Unique Admin Username</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: 'var(--accent)' }}>
                    @
                  </span>
                  <input
                    className="input"
                    style={{ paddingLeft: 28 }}
                    required
                    placeholder="admin_jordan"
                    value={newAdminUsername}
                    onChange={(e) => setNewAdminUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                  />
                </div>
                {adminUsernameStatus && (
                  <div style={{ fontSize: '0.75rem', marginTop: 4, color: adminUsernameStatus.available ? 'var(--accent-2)' : '#E63946', fontWeight: 600 }}>
                    {adminUsernameStatus.available ? '✓ ' : '✕ '} {adminUsernameStatus.message}
                  </div>
                )}
              </div>

              <div>
                <label className="label">Official Admin Email</label>
                <input
                  type="email"
                  className="input"
                  required
                  placeholder="jordan@studyclub.edu"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Secure Password (min 6 characters)</label>
                <input
                  type="password"
                  className="input"
                  required
                  placeholder="••••••••••••"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="label">Department / Title</label>
                  <input
                    className="input"
                    placeholder="Platform Operations"
                    value={newAdminDepartment}
                    onChange={(e) => setNewAdminDepartment(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Admin Passcode</label>
                  <input
                    type="password"
                    className="input"
                    required
                    placeholder="Enter admin passcode"
                    value={newAdminPasscode}
                    onChange={(e) => setNewAdminPasscode(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setShowNewAdminModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  Confirm & Register Admin 🛡️
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: CREATE STUDY CLUB ── */}
      {showNewClubModal && (
        <div className="modal-overlay" onClick={() => setShowNewClubModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Create Study Club as Admin</h3>
              <button type="button" onClick={() => setShowNewClubModal(false)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateClub} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="label">Study Club Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. Advanced Algorithms Circle"
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                />
              </div>

              <div>
                <label className="label">Club Mission / Description</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="What will members study and accomplish together?"
                  value={newClubDesc}
                  onChange={(e) => setNewClubDesc(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" onClick={() => setShowNewClubModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Create Club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
