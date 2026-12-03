import { Router } from 'express'
import { authenticateJWT } from '../middleware/auth.js'
import {
  getActiveAnnouncementsForUser,
  listStudyClubs,
  createStudyClub,
  joinStudyClubByCode,
  deleteOwnStudyClub,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  listNotes,
  createNote,
  deleteNote,
  getLeaderboard,
  getWeeklyStudyHours,
  logStudyHours,
  recordPomodoroSession,
  recordAiActivity,
  getAchievements,
  getClubWorkspace,
  postClubMessage,
  saveClubScratchpad,
  addClubResource,
  deleteClubResource,
  updateClubPresence,
  extractUrlContent
} from '../controllers/platformController.js'

const router = Router()

router.use(authenticateJWT)

router.get('/announcements', getActiveAnnouncementsForUser)

router.get('/study-clubs', listStudyClubs)
router.post('/study-clubs', createStudyClub)
router.post('/study-clubs/join', joinStudyClubByCode)
router.delete('/study-clubs/:id', deleteOwnStudyClub)
router.get('/study-clubs/:id/workspace', getClubWorkspace)
router.post('/study-clubs/:id/messages', postClubMessage)
router.put('/study-clubs/:id/scratchpad', saveClubScratchpad)
router.post('/study-clubs/:id/resources', addClubResource)
router.delete('/study-clubs/:id/resources/:resourceId', deleteClubResource)
router.put('/study-clubs/:id/presence', updateClubPresence)

router.get('/tasks', listTasks)
router.post('/tasks', createTask)
router.patch('/tasks/:id', updateTask)
router.delete('/tasks/:id', deleteTask)

router.get('/notes', listNotes)
router.post('/notes', createNote)
router.delete('/notes/:id', deleteNote)

router.get('/leaderboard', getLeaderboard)
router.get('/study-hours/weekly', getWeeklyStudyHours)
router.post('/study-hours', logStudyHours)
router.post('/pomodoro', recordPomodoroSession)
router.post('/activity/ai', recordAiActivity)
router.get('/achievements', getAchievements)
router.post('/ai/extract-url', extractUrlContent)

export default router
