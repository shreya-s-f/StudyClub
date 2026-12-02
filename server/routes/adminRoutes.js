import { Router } from 'express'
import { authenticateJWT, requireAdmin } from '../middleware/auth.js'
import {
  getDashboard,
  getAnalytics,
  getUsers,
  getUserById,
  createAdmin,
  promoteUser,
  demoteUser,
  suspendUser,
  activateUser,
  deleteUser,
  getStudyClubs,
  getStudyClubById,
  createAdminStudyClub,
  approveStudyClub,
  suspendStudyClub,
  deleteStudyClub,
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  toggleAnnouncement,
  deleteAnnouncement,
  getAuditLogs,
  exportAdminData
} from '../controllers/adminController.js'

const router = Router()

// Every admin route requires a valid JWT AND verified admin role in database
router.use(authenticateJWT, requireAdmin)

// Dashboard & Analytics
router.get('/dashboard', getDashboard)
router.get('/analytics', getAnalytics)
router.get('/export', exportAdminData)

// User & Admin Management
router.get('/users', getUsers)
router.get('/users/:id', getUserById)
router.post('/admins', createAdmin)
router.patch('/users/:id/promote', promoteUser)
router.patch('/users/:id/demote', demoteUser)
router.patch('/users/:id/suspend', suspendUser)
router.patch('/users/:id/activate', activateUser)
router.delete('/users/:id', deleteUser)

// Study Clubs Moderation
router.get('/study-clubs', getStudyClubs)
router.get('/study-clubs/:id', getStudyClubById)
router.post('/study-clubs', createAdminStudyClub)
router.patch('/study-clubs/:id/approve', approveStudyClub)
router.patch('/study-clubs/:id/suspend', suspendStudyClub)
router.delete('/study-clubs/:id', deleteStudyClub)

// Broadcasts & Announcements
router.get('/announcements', getAnnouncements)
router.post('/announcements', createAnnouncement)
router.put('/announcements/:id', updateAnnouncement)
router.patch('/announcements/:id/toggle', toggleAnnouncement)
router.delete('/announcements/:id', deleteAnnouncement)

// Immutable Security Audit Logs
router.get('/audit-logs', getAuditLogs)

export default router
