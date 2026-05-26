// backend/src/middleware/validateInput.js
// CONSTRAINT 5: Input validation — length check + at least one content check.
// Adjust field name, max length, and content check for your specific feature.

const MAX_EXPLANATION_LENGTH = 2000
const MAX_TITLE_LENGTH = 100

export function validateAIInput(req, res, next) {
  const { problemTitle, explanation } = req.body

  // Check 1: Title validation
  if (!problemTitle || typeof problemTitle !== 'string' || problemTitle.trim().length === 0) {
    return res.status(400).json({
      error: 'title_required',
      message: 'Problem title is required.'
    })
  }

  if (problemTitle.length > MAX_TITLE_LENGTH) {
    return res.status(400).json({
      error: 'title_too_long',
      message: `Problem title must not exceed ${MAX_TITLE_LENGTH} characters.`,
      limit: MAX_TITLE_LENGTH,
      received: problemTitle.length
    })
  }

  // Check 2: Explanation validation
  if (!explanation || typeof explanation !== 'string' || explanation.trim().length === 0) {
    return res.status(400).json({
      error: 'explanation_required',
      message: 'Explanation text is required.'
    })
  }

  if (explanation.length > MAX_EXPLANATION_LENGTH) {
    return res.status(400).json({
      error: 'explanation_too_long',
      message: `Explanation must not exceed ${MAX_EXPLANATION_LENGTH} characters.`,
      limit: MAX_EXPLANATION_LENGTH,
      received: explanation.length
    })
  }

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
    return res.status(400).json({
      error: 'invalid_domain_content',
      message: 'Your explanation does not seem to contain standard algorithmic or technical programming concepts. Please include time/space complexity or details of your data structures/loops.'
    })
  }

  next()
}
