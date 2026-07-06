import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import jwt from 'jsonwebtoken'
import { authMiddleware } from '../src/middleware/authMiddleware.js'

const SECRET = 'test-secret-value-at-least-32-characters-long'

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

describe('authMiddleware', () => {
  let res
  let next

  beforeEach(() => {
    process.env.JWT_SECRET = SECRET
    res = makeRes()
    next = vi.fn()
  })

  afterEach(() => {
    delete process.env.JWT_SECRET
  })

  it('rejects a request with no Authorization header', () => {
    authMiddleware({ headers: {} }, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(401)
    expect(res.body.error).toBe('unauthorized')
  })

  it('rejects an Authorization header that does not start with Bearer', () => {
    authMiddleware({ headers: { authorization: 'Token abc' } }, res, next)

    expect(res.statusCode).toBe(401)
    expect(res.body.error).toBe('unauthorized')
  })

  it('rejects an invalid/garbage token', () => {
    authMiddleware({ headers: { authorization: 'Bearer not-a-real-jwt' } }, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(401)
    expect(res.body.message).toBe('Invalid or expired token')
  })

  it('rejects a token signed with a different secret', () => {
    const token = jwt.sign({ userId: 'u1', email: 'u1@example.com' }, 'a-completely-different-secret-key')
    authMiddleware({ headers: { authorization: `Bearer ${token}` } }, res, next)

    expect(res.statusCode).toBe(401)
  })

  it('rejects an expired token', () => {
    const token = jwt.sign({ userId: 'u1', email: 'u1@example.com' }, SECRET, { expiresIn: -10 })
    authMiddleware({ headers: { authorization: `Bearer ${token}` } }, res, next)

    expect(res.statusCode).toBe(401)
    expect(res.body.message).toBe('Invalid or expired token')
  })

  it('accepts a valid token and populates req.user from the payload', () => {
    const token = jwt.sign({ userId: 'candidate-123', email: 'candidate-123@example.com' }, SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalledOnce()
    expect(res.statusCode).toBeNull()
    expect(req.user).toEqual({ id: 'candidate-123', email: 'candidate-123@example.com' })
  })
})
