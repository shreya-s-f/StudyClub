import { Router } from 'express'
import { authenticateJWT } from '../middleware/auth.js'
import {
  getActiveAnnouncementsForUser,
  listStudyClubs,
  createStudyClub
} from '../controllers/platformController.js'

const router = Router()

router.use(authenticateJWT)

router.get('/announcements', getActiveAnnouncementsForUser)
router.get('/study-clubs', listStudyClubs)
router.post('/study-clubs', createStudyClub)

export default router
