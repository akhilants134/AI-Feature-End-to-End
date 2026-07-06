// backend/src/utils/errorResponse.js
// Shared helper for sending consistent JSON error responses.
// Replaces the repeated  res.status(code).json({ error, message, ...extra })  pattern
// found across middleware, controllers, and the global error handler.

export function sendError(res, statusCode, error, message, extra = {}) {
  return res.status(statusCode).json({ error, message, ...extra })
}
