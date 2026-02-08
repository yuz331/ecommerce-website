import { Router } from 'express'
import { registerValidator, loginValidator, validate } from '../utils/validate'
import { register, login, profile, refresh, logout } from '../controllers/authController'
import { authenticateToken } from '../middleware/auth'

const router = Router()

// Register a new user
router.post('/register', validate(registerValidator), register)

// Login and receive JWT tokens
router.post('/login', validate(loginValidator), login)

// Refresh access token using refresh token
router.post('/refresh', refresh)

// Logout clears cookies
router.post('/logout', logout)

// Get current user profile; requires authentication
router.get('/profile', authenticateToken, profile)

export default router