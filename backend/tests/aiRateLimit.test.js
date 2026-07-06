import { describe, it, expect, beforeEach, vi } from 'vitest'
import { aiRateLimit } from '../src/middleware/aiRateLimit.js'

// Minimal res double that satisfies express-rate-limit's header writes and our handler.
function makeRes() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value
    },
    getHeader(name) {
      return this.headers[name]
    },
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

// Drives the async rate-limit middleware once, resolving when next() or the
// limit handler (which sends a response) runs.
function runOnce(req) {
  return new Promise((resolve) => {
    const res = makeRes()
    let settled = false
    const done = (nextCalled) => {
      if (settled) return
      settled = true
      resolve({ res, nextCalled })
    }
    // If the handler responds instead of calling next, detect via json().
    const originalJson = res.json.bind(res)
    res.json = (payload) => {
      const r = originalJson(payload)
      done(false)
      return r
    }
    aiRateLimit(req, res, () => done(true))
  })
}

describe('aiRateLimit', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('is an express middleware function', () => {
    expect(typeof aiRateLimit).toBe('function')
    expect(aiRateLimit.length).toBeGreaterThanOrEqual(3)
  })

  it('allows requests under the limit and calls next()', async () => {
    const req = { user: { id: `under-${Date.now()}` }, path: '/api/analyze', headers: {}, ip: '1.2.3.4' }
    const { nextCalled } = await runOnce(req)
    expect(nextCalled).toBe(true)
  })

  it('keys by user id so different users have independent budgets', async () => {
    const userA = `a-${Date.now()}`
    const userB = `b-${Date.now()}`

    // Exhaust user A's 20-request budget.
    for (let i = 0; i < 20; i++) {
      await runOnce({ user: { id: userA }, path: '/api/analyze', headers: {}, ip: '9.9.9.9' })
    }
    const overA = await runOnce({ user: { id: userA }, path: '/api/analyze', headers: {}, ip: '9.9.9.9' })
    // User B (same IP) should still be allowed — proving keying is by user id, not IP.
    const firstB = await runOnce({ user: { id: userB }, path: '/api/analyze', headers: {}, ip: '9.9.9.9' })

    expect(overA.nextCalled).toBe(false)
    expect(overA.res.statusCode).toBe(429)
    expect(firstB.nextCalled).toBe(true)
  })

  it('returns the documented 429 payload once the limit is exceeded', async () => {
    const userId = `over-${Date.now()}`
    let limited
    for (let i = 0; i < 25; i++) {
      limited = await runOnce({ user: { id: userId }, path: '/api/analyze', headers: {}, ip: '5.5.5.5' })
    }

    expect(limited.res.statusCode).toBe(429)
    expect(limited.res.body).toMatchObject({
      error: true,
      statusCode: 429,
      retryAfter: 3600
    })
    expect(limited.res.body.message).toMatch(/limit reached/i)
  })
})
