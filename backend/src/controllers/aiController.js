// backend/src/controllers/aiController.js
// This controller is intentionally minimal.
// It delegates to aiService — it does NOT build prompts directly.

import { callAI } from '../services/aiService.js'
import { logError } from '../utils/logger.js'
import { sendError } from '../utils/errorResponse.js'

export async function aiController(req, res) {
  try {
    const { problemTitle, explanation } = req.body

    const result = await callAI({ problemTitle, explanation }, req.user.id)

    // Detect fallback from aiService
    if (result?.fallback === true) {
      return res.status(503).json(result)
    }

    return res.status(200).json({
      success: true,
      result
    })
  } catch (err) {
    logError('CONTROLLER_ERROR', { error: err.message, userId: req.user?.id })
    return sendError(res, 500, 'server_error', 'Unable to process request. Please try again.')
  }
}
