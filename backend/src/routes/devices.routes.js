import { Router } from 'express'
import { listDevices, getDevice, createDevice, updateDevice, deleteDevice } from '../controllers/devices.controller.js'
import { requireAuth, requireAdmin, attachUserIfPresent } from '../middleware/auth.js'
import { uploadDevicePhotos } from '../middleware/upload.js'

const router = Router()

router.get('/', attachUserIfPresent, listDevices)
router.get('/:id', attachUserIfPresent, getDevice)
router.post('/', requireAuth, requireAdmin, uploadDevicePhotos, createDevice)
router.put('/:id', requireAuth, requireAdmin, uploadDevicePhotos, updateDevice)
router.delete('/:id', requireAuth, requireAdmin, deleteDevice)

export default router
