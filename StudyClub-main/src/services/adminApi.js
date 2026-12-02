import { apiRequest } from './api'

export const adminApi = {
  getDashboard: () => apiRequest('/api/admin/dashboard'),

  getAnalytics: () => apiRequest('/api/admin/analytics'),

  exportData: () => apiRequest('/api/admin/export'),

  // Users & Admins
  getUsers: ({ search = '', role = 'all', status = 'all' } = {}) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (role !== 'all') params.set('role', role)
    if (status !== 'all') params.set('status', status)
    const qs = params.toString()
    return apiRequest(`/api/admin/users${qs ? `?${qs}` : ''}`)
  },

  getUserById: (id) => apiRequest(`/api/admin/users/${encodeURIComponent(id)}`),

  createAdmin: (payload) =>
    apiRequest('/api/admin/admins', { method: 'POST', body: payload }),

  promoteUser: (id) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/promote`, { method: 'PATCH' }),

  demoteUser: (id) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/demote`, { method: 'PATCH' }),

  suspendUser: (id, reason = '') =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/suspend`, {
      method: 'PATCH',
      body: { reason }
    }),

  activateUser: (id) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}/activate`, { method: 'PATCH' }),

  deleteUser: (id) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Study Clubs Moderation
  getStudyClubs: ({ search = '', status = 'all' } = {}) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (status !== 'all') params.set('status', status)
    const qs = params.toString()
    return apiRequest(`/api/admin/study-clubs${qs ? `?${qs}` : ''}`)
  },

  getStudyClubById: (id) =>
    apiRequest(`/api/admin/study-clubs/${encodeURIComponent(id)}`),

  createStudyClub: (payload) =>
    apiRequest('/api/admin/study-clubs', { method: 'POST', body: payload }),

  approveStudyClub: (id) =>
    apiRequest(`/api/admin/study-clubs/${encodeURIComponent(id)}/approve`, { method: 'PATCH' }),

  suspendStudyClub: (id) =>
    apiRequest(`/api/admin/study-clubs/${encodeURIComponent(id)}/suspend`, { method: 'PATCH' }),

  deleteStudyClub: (id, permanent = false) =>
    apiRequest(`/api/admin/study-clubs/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`, {
      method: 'DELETE'
    }),

  // Broadcasts & Announcements
  getAnnouncements: () => apiRequest('/api/admin/announcements'),

  createAnnouncement: (payload) =>
    apiRequest('/api/admin/announcements', { method: 'POST', body: payload }),

  updateAnnouncement: (id, payload) =>
    apiRequest(`/api/admin/announcements/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload
    }),

  toggleAnnouncement: (id) =>
    apiRequest(`/api/admin/announcements/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),

  deleteAnnouncement: (id) =>
    apiRequest(`/api/admin/announcements/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Security Audit Logs (immutable)
  getAuditLogs: ({ search = '', action = 'all', admin = 'all', date = '', page = 1, limit = 15 } = {}) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (action !== 'all') params.set('action', action)
    if (admin !== 'all') params.set('admin', admin)
    if (date) params.set('date', date)
    params.set('page', String(page))
    params.set('limit', String(limit))
    return apiRequest(`/api/admin/audit-logs?${params.toString()}`)
  }
}
