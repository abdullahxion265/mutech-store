import { Router } from 'express'
import { submitApplication, listApplications, updateApplicationStatus } from '../controllers/applications.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import { uploadApplicationPhoto } from '../middleware/upload.js'

const router = Router()

router.post('/', uploadApplicationPhoto, submitApplication)
router.get('/', requireAuth, requireAdmin, listApplications)
router.patch('/:id', requireAuth, requireAdmin, updateApplicationStatus)

export default router
