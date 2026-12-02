import { Router } from 'express'
import {
  hasRegisteredUsers,
  checkUsernameAvailability,
  signup,
  login,
  getMe,
  updateProfile
} from '../controllers/authController.js'
import { authenticateJWT } from '../middleware/auth.js'

const router = Router()

router.get('/has-users', hasRegisteredUsers)
router.get('/check-username', checkUsernameAvailability)
router.post('/signup', signup)
router.post('/login', login)
router.get('/me', authenticateJWT, getMe)
router.put('/profile', authenticateJWT, updateProfile)

export default router
