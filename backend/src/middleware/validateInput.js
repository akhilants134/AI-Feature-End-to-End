// backend/src/middleware/validateInput.js
// CONSTRAINT 5: Input validation — length check + at least one content check.
// Adjust field name, max length, and content check for your specific feature.

import { sendError } from '../utils/errorResponse.js'
import { requireNonEmptyString, enforceMaxLength } from '../utils/validateField.js'

const MAX_EXPLANATION_LENGTH = 2000
const MAX_TITLE_LENGTH = 100

export function validateAIInput(req, res, next) {
  const { problemTitle, explanation } = req.body

  // Check 1: Title validation
  if (!requireNonEmptyString(res, problemTitle, 'Problem title', 'title_required')) return
  if (!enforceMaxLength(res, problemTitle, MAX_TITLE_LENGTH, 'Problem title', 'title_too_long')) return

  // Check 2: Explanation validation
  if (!requireNonEmptyString(res, explanation, 'Explanation text', 'explanation_required')) return
  if (!enforceMaxLength(res, explanation, MAX_EXPLANATION_LENGTH, 'Explanation', 'explanation_too_long')) return

  // Check 3: Domain-specific check (contains standard technical/algorithmic terminology)
  const techKeywords = [
    'time', 'space', 'complexity', 'loop', 'array', 'binary', 'tree', 
    'node', 'hash', 'map', 'sort', 'search', 'recursion', 'pointer', 
    'graph', 'stack', 'queue', 'matrix', 'heap', 'index', 'iteration', 
    'o(1)', 'o(n)', 'o(log', 'worst', 'best', 'average', 'memoization'
  ]
  
  const textLower = explanation.toLowerCase()
  const hasTechTerm = techKeywords.some(keyword => textLower.includes(keyword))

  if (!hasTechTerm) {
    return sendError(res, 400, 'invalid_domain_content',
      'Your explanation does not seem to contain standard algorithmic or technical programming concepts. Please include time/space complexity or details of your data structures/loops.'
    )
  }

  next()
}
