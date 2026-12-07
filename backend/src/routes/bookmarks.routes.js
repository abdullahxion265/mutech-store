import { Router } from 'express'
import { listBookmarks, addBookmark, removeBookmark } from '../controllers/bookmarks.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)
router.get('/', listBookmarks)
router.post('/:deviceId', addBookmark)
router.delete('/:deviceId', removeBookmark)

export default router
