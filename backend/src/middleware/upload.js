import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { PHOTO_SLOTS } from '../constants/photoSlots.js'

const UPLOAD_ROOT = path.resolve('uploads')

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function makeStorage(subfolder) {
  return multer.diskStorage({
    destination(req, file, cb) {
      const dir = path.join(UPLOAD_ROOT, subfolder)
      ensureDir(dir)
      cb(null, dir)
    },
    filename(req, file, cb) {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
      cb(null, `${unique}${path.extname(file.originalname)}`)
    },
  })
}

const imageFileFilter = (req, file, cb) => {
  if (/^image\/(jpeg|jpg|png|webp)$/.test(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only JPEG, PNG, or WEBP images are allowed.'))
  }
}

const MAX_FILE_SIZE = 8 * 1024 * 1024 // 8MB per photo

// Six named fields, one per photo slot — keeps each upload explicitly tied
// to its slot number instead of relying on array order.
export const uploadDevicePhotos = multer({
  storage: makeStorage('devices'),
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
}).fields(PHOTO_SLOTS.map((s) => ({ name: s.field, maxCount: 1 })))

export const uploadApplicationPhoto = multer({
  storage: makeStorage('applications'),
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
}).single('reference_photo')
