import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock the service the controller delegates to.
vi.mock('../src/services/aiService.js', () => ({
  callAI: vi.fn()
}))

import { callAI } from '../src/services/aiService.js'
import { aiController } from '../src/controllers/aiController.js'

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

describe('aiController', () => {
  let res

  beforeEach(() => {
    vi.clearAllMocks()
    res = makeRes()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('returns 200 with success wrapper on a normal result', async () => {
    const analysis = { overallScore: 85, confidence: 'high' }
    callAI.mockResolvedValue(analysis)

    const req = { body: { problemTitle: 'Two Sum', explanation: 'hash map' }, user: { id: 'u1' } }
    await aiController(req, res)

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ success: true, result: analysis })
  })

  it('passes the validated body and user id through to callAI', async () => {
    callAI.mockResolvedValue({ overallScore: 1 })
    const req = { body: { problemTitle: 'T', explanation: 'E' }, user: { id: 'user-42' } }

    await aiController(req, res)

    expect(callAI).toHaveBeenCalledWith({ problemTitle: 'T', explanation: 'E' }, 'user-42')
  })

  it('returns 503 and forwards the fallback payload when the service reports a fallback', async () => {
    const fallback = { success: false, fallback: true, message: 'Analysis unavailable. Please try again shortly.' }
    callAI.mockResolvedValue(fallback)

    const req = { body: {}, user: { id: 'u1' } }
    await aiController(req, res)

    expect(res.statusCode).toBe(503)
    expect(res.body).toEqual(fallback)
  })

  it('returns 500 with a generic error when the service throws', async () => {
    callAI.mockRejectedValue(new Error('boom'))

    const req = { body: {}, user: { id: 'u1' } }
    await aiController(req, res)

    expect(res.statusCode).toBe(500)
    expect(res.body.error).toBe('server_error')
    expect(res.body.message).toBe('Unable to process request. Please try again.')
  })

  it('does not crash if req.user is missing when an error is thrown', async () => {
    callAI.mockRejectedValue(new Error('boom'))

    const req = { body: {} }
    await aiController(req, res)

    expect(res.statusCode).toBe(500)
  })
})
