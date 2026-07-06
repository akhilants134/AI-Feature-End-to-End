import { describe, it, expect, beforeEach, vi } from 'vitest'
import { validateAIInput } from '../src/middleware/validateInput.js'

function makeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    }
  }
}

describe('validateAIInput', () => {
  let res
  let next

  beforeEach(() => {
    res = makeRes()
    next = vi.fn()
  })

  it('calls next() for valid input containing a technical keyword', () => {
    const req = { body: { problemTitle: 'Two Sum', explanation: 'Use a hash map for O(n) time complexity.' } }
    validateAIInput(req, res, next)

    expect(next).toHaveBeenCalledOnce()
    expect(res.statusCode).toBeNull()
  })

  it('rejects a missing title with title_required', () => {
    const req = { body: { explanation: 'Uses a binary search.' } }
    validateAIInput(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('title_required')
  })

  it('rejects a whitespace-only title', () => {
    const req = { body: { problemTitle: '   ', explanation: 'Uses a binary search.' } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('title_required')
  })

  it('rejects a non-string title', () => {
    const req = { body: { problemTitle: 42, explanation: 'Uses a binary search.' } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('title_required')
  })

  it('rejects a title longer than 100 characters', () => {
    const req = { body: { problemTitle: 'a'.repeat(101), explanation: 'Uses a binary search.' } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('title_too_long')
    expect(res.body.limit).toBe(100)
    expect(res.body.received).toBe(101)
  })

  it('rejects a missing explanation with explanation_required', () => {
    const req = { body: { problemTitle: 'Two Sum' } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('explanation_required')
  })

  it('rejects a whitespace-only explanation', () => {
    const req = { body: { problemTitle: 'Two Sum', explanation: '    ' } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('explanation_required')
  })

  it('rejects an explanation longer than 2000 characters', () => {
    const req = { body: { problemTitle: 'Two Sum', explanation: 'array '.repeat(400) } }
    validateAIInput(req, res, next)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('explanation_too_long')
    expect(res.body.limit).toBe(2000)
  })

  it('rejects an explanation with no technical keywords', () => {
    const req = { body: { problemTitle: 'My Day', explanation: 'I woke up and ate breakfast then went outside.' } }
    validateAIInput(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('invalid_domain_content')
  })

  it('accepts a technical keyword regardless of case', () => {
    const req = { body: { problemTitle: 'Sort It', explanation: 'We SORT the input first.' } }
    validateAIInput(req, res, next)

    expect(next).toHaveBeenCalledOnce()
  })

  it('accepts a title of exactly 100 characters', () => {
    const req = { body: { problemTitle: 'a'.repeat(100), explanation: 'Uses a hash map.' } }
    validateAIInput(req, res, next)

    expect(next).toHaveBeenCalledOnce()
  })
})
