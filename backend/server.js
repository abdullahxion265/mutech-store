import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import dotenv from 'dotenv'
import path from 'path'

import authRoutes from './src/routes/auth.routes.js'
import adminRoutes from './src/routes/admin.routes.js'
import deviceRoutes from './src/routes/devices.routes.js'
import bookmarkRoutes from './src/routes/bookmarks.routes.js'
import applicationRoutes from './src/routes/applications.routes.js'

dotenv.config({ quiet: true })

const app = express()
const PORT = process.env.PORT || 4000
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean)

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : '*' }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

// Serve uploaded device/application photos as static files
app.use('/uploads', express.static(path.resolve('uploads')))

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'mutech-store-backend' }))

app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/devices', deviceRoutes)
app.use('/api/bookmarks', bookmarkRoutes)
app.use('/api/applications', applicationRoutes)

// Central error handler — catches multer file errors and any unhandled
// async rejections from the route handlers above.
app.use((err, req, res, next) => {
  console.error(err)
  const status = err.status || 400
  res.status(status).json({ error: err.message || 'Something went wrong.' })
})

app.listen(PORT, () => {
  console.log(`Mutech Store API listening on port ${PORT}`)
})
