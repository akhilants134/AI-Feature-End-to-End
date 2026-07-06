import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { validateEnv } from './services/aiService.js'
import aiRouter from './routes/aiRoutes.js'
import { logError } from './utils/logger.js'
import { sendError } from './utils/errorResponse.js'

// Block startup if API key missing
validateEnv()

const app = express()

app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}))
app.use(express.json({ limit: '1mb' }))

// Health check — required for Render and the PR verification
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

// Mount your AI routes — update the path if needed
app.use('/api', aiRouter)

app.use((err, req, res, next) => {
  logError('UNHANDLED_ERROR', { error: err.message })
  sendError(res, 500, 'server_error', 'An unexpected error occurred.')
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`AI Feature backend running on port ${PORT}`)
})
