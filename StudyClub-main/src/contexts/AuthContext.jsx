import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { apiRequest, getAuthToken, setAuthToken } from '../services/api'

const AuthContext = createContext(null)

const STORAGE_KEYS = {
  CURRENT_USER: 'studyclub-user'
}

const safeStorage = {
  getItem: (key) => {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null
    } catch {
      return null
    }
  },
  setItem: (key, val) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, val)
      }
    } catch {
      // ignore storage errors
    }
  },
  removeItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key)
      }
    } catch {
      // ignore storage errors
    }
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [announcements, setAnnouncements] = useState([])
  const [showTour, setShowTour] = useState(false)

  const refreshAnnouncements = useCallback(async () => {
    if (!getAuthToken()) {
      setAnnouncements([])
      return
    }
    try {
      const data = await apiRequest('/api/announcements')
      setAnnouncements(data.announcements || [])
    } catch {
      // keep existing announcements on transient error
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function initAuth() {
      const token = getAuthToken()
      if (!token) {
        safeStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
        if (mounted) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      try {
        const data = await apiRequest('/api/auth/me')
        if (mounted && data.user) {
          setUser(data.user)
          safeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user))
          await refreshAnnouncements()
        }
      } catch (err) {
        // Invalid/expired token or suspended account
        setAuthToken(null)
        safeStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
        if (mounted) {
          setUser(null)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initAuth()
    return () => {
      mounted = false
    }
  }, [refreshAnnouncements])

  // Real-time announcements polling while authenticated
  useEffect(() => {
    if (!user) return
    const interval = setInterval(() => {
      refreshAnnouncements()
    }, 20000)
    return () => clearInterval(interval)
  }, [user, refreshAnnouncements])

  const refreshUser = useCallback(async () => {
    if (!getAuthToken()) return null
    try {
      const data = await apiRequest('/api/auth/me')
      if (data.user) {
        setUser(data.user)
        safeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user))
        return data.user
      }
    } catch {
      // ignore transient refresh failure
    }
    return null
  }, [])

  useEffect(() => {
    const onStudyUpdated = () => {
      refreshUser()
    }
    window.addEventListener('studyclub:study-updated', onStudyUpdated)
    return () => window.removeEventListener('studyclub:study-updated', onStudyUpdated)
  }, [refreshUser])

  const hasRegisteredUsers = async () => {
    try {
      const data = await apiRequest('/api/auth/has-users')
      return Boolean(data.hasUsers)
    } catch {
      return true
    }
  }

  const checkUsernameAvailability = async (usernameCandidate) => {
    if (!usernameCandidate || !usernameCandidate.trim()) {
      return { available: false, message: 'Username cannot be blank' }
    }
    try {
      return await apiRequest(
        `/api/auth/check-username?username=${encodeURIComponent(usernameCandidate.trim())}`
      )
    } catch (err) {
      return { available: false, message: err.message || 'Could not verify username' }
    }
  }

  const signup = async ({
    name,
    username,
    email,
    password,
    major,
    role = 'student',
    adminPasscode,
    department
  }) => {
    const data = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { name, username, email, password, major, role, adminPasscode, department }
    })

    setAuthToken(data.token)
    setUser(data.user)
    safeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user))
    if (data.user?.role !== 'admin') {
      const doneKey = `studyclub_tour_done_${data.user.id}`
      if (!safeStorage.getItem(doneKey)) {
        setShowTour(true)
      }
    }
    await refreshAnnouncements()
    return data.user
  }

  const openTour = () => setShowTour(true)

  const dismissTour = () => {
    setShowTour(false)
    if (user?.id) {
      safeStorage.setItem(`studyclub_tour_done_${user.id}`, 'true')
    }
  }

  const login = async ({ identifier, email, password, asAdmin = false }) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { identifier: identifier || email, password, asAdmin }
    })

    setAuthToken(data.token)
    setUser(data.user)
    safeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user))
    await refreshAnnouncements()
    return data.user
  }

  const logout = () => {
    setAuthToken(null)
    safeStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
    setUser(null)
    setAnnouncements([])
    setShowTour(false)
  }

  const updateUserProfile = async (updates) => {
    const data = await apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: updates
    })
    setUser(data.user)
    safeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(data.user))
    return data.user
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        updateUserProfile,
        hasRegisteredUsers,
        checkUsernameAvailability,
        announcements,
        refreshAnnouncements,
        showTour,
        openTour,
        dismissTour
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
