import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import toast from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ClubProvider } from './contexts/ClubContext'
import { PomodoroProvider } from './contexts/PomodoroContext'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import StudyClubPage from './pages/StudyClubPage'
import AIAssistantPage from './pages/AIAssistantPage'
import PlannerPage from './pages/PlannerPage'
import AdminPage from './pages/AdminPage'
import ProjectGuidePage from './pages/ProjectGuidePage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import AppLayout from './components/layout/AppLayout'
import ThreeDBackground from './components/ThreeDBackground'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }
  return user ? children : <Navigate to="/login" replace />
}

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading && user && user.role !== 'admin') {
      toast.error('Access denied: Administrator privileges required to access the Admin Console.')
    }
  }, [user, loading])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

const AppRoutes = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? "/admin" : "/dashboard"} replace /> : <LoginPage />} />
      <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? "/admin" : "/dashboard") : "/login"} replace />} />
      <Route path="/about" element={<ProjectGuidePage />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/clubs" element={<StudyClubPage />} />
        <Route path="/ai" element={<AIAssistantPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/guide" element={<ProjectGuidePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
      </Route>
      {/* Catch-all fallback route to prevent blank page on unknown paths */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ClubProvider>
            <PomodoroProvider>
              <ThreeDBackground />
              <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
                <AppRoutes />
              </div>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    fontSize: '0.875rem',
                    boxShadow: 'var(--shadow-md)'
                  }
                }}
              />
            </PomodoroProvider>
          </ClubProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
