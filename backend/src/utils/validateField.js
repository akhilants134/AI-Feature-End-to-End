// backend/src/utils/validateField.js
// Reusable field-validation helpers extracted from validateInput.js
// to eliminate the duplicated required-string + max-length checks.

import { sendError } from './errorResponse.js'

export function requireNonEmptyString(res, value, fieldLabel, errorCode) {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    sendError(res, 400, errorCode, `${fieldLabel} is required.`)
    return false
  }
  return true
}

export function enforceMaxLength(res, value, maxLength, fieldLabel, errorCode) {
  if (value.length > maxLength) {
    sendError(res, 400, errorCode, `${fieldLabel} must not exceed ${maxLength} characters.`, {
      limit: maxLength,
      received: value.length
    })
    return false
  }
  return true
}
