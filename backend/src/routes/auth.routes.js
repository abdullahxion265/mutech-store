import { Router } from 'express'
import { signup, login, me, savePushToken } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/signup', signup)
router.post('/login', login)
router.get('/me', requireAuth, me)
router.post('/push-token', requireAuth, savePushToken)

export default router
