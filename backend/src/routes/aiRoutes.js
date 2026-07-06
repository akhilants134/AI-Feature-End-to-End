// backend/src/routes/aiRoutes.js
// MIDDLEWARE ORDER IS A CONSTRAINT — do not change the sequence.
// 1. authMiddleware — sets req.user.id (required by aiRateLimit)
// 2. aiRateLimit — uses req.user.id (fails without authMiddleware first)
// 3. validateAIInput — validates input before LLM call
// 4. aiController — calls LLM only if all above pass

import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { aiRateLimit } from '../middleware/aiRateLimit.js'
import { validateAIInput } from '../middleware/validateInput.js'
import { aiController } from '../controllers/aiController.js'

import jwt from 'jsonwebtoken'

const router = express.Router()

// Mock JWT generator endpoint for testing and local usage.
// It mints signed tokens for arbitrary usernames without authentication, so it
// must never be exposed in production — only register it outside production.
if (process.env.NODE_ENV !== 'production') {
  router.post('/auth/token', (req, res, next) => {
    try {
      const { username } = req.body || {}
      const userId = username ? username.trim().toLowerCase() : 'candidate-123'
      const email = username ? `${userId}@example.com` : 'candidate-123@example.com'

      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured')
      }

      const token = jwt.sign(
        { userId, email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      )

      return res.status(200).json({ token })
    } catch (err) {
      console.error('[TOKEN_ERROR]', { error: err.message })
      next(err)
    }
  })
}

// Update '/analyze' to a path that reflects your feature
router.post('/analyze', authMiddleware, aiRateLimit, validateAIInput, aiController)

export default router
