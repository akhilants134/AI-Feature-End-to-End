import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import express from 'express'
import jwt from 'jsonwebtoken'

const SECRET = 'test-secret-value-at-least-32-characters-long'

// Starts an express app mounting a freshly-imported router and returns the base URL.
async function startServer() {
  vi.resetModules()
  const { default: router } = await import('../src/routes/aiRoutes.js')
  const app = express()
  app.use(express.json())
  app.use('/api', router)

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  const { port } = server.address()
  return { baseUrl: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) }
}

describe('aiRoutes /auth/token (non-production)', () => {
  let ctx

  beforeEach(async () => {
    process.env.JWT_SECRET = SECRET
    process.env.NODE_ENV = 'development'
    ctx = await startServer()
  })

  afterEach(async () => {
    await ctx.close()
    delete process.env.NODE_ENV
    delete process.env.JWT_SECRET
  })

  it('mints a token for a provided username (normalized to lowercase)', async () => {
    const res = await fetch(`${ctx.baseUrl}/api/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: '  Alice  ' })
    })
    expect(res.status).toBe(200)

    const { token } = await res.json()
    const decoded = jwt.verify(token, SECRET)
    expect(decoded.userId).toBe('alice')
    expect(decoded.email).toBe('alice@example.com')
  })

  it('handles a request with no parsed body (undefined req.body)', async () => {
    // No Content-Type/body means express.json leaves req.body undefined,
    // exercising the `req.body || {}` guard.
    const res = await fetch(`${ctx.baseUrl}/api/auth/token`, { method: 'POST' })
    expect(res.status).toBe(200)

    const { token } = await res.json()
    const decoded = jwt.verify(token, SECRET)
    expect(decoded.userId).toBe('candidate-123')
  })

  it('falls back to a default identity when no username is given', async () => {
    const res = await fetch(`${ctx.baseUrl}/api/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })
    expect(res.status).toBe(200)

    const { token } = await res.json()
    const decoded = jwt.verify(token, SECRET)
    expect(decoded.userId).toBe('candidate-123')
    expect(decoded.email).toBe('candidate-123@example.com')
  })
})

describe('aiRoutes /auth/token (production)', () => {
  let ctx

  beforeEach(async () => {
    process.env.JWT_SECRET = SECRET
    process.env.NODE_ENV = 'production'
    ctx = await startServer()
  })

  afterEach(async () => {
    await ctx.close()
    delete process.env.NODE_ENV
    delete process.env.JWT_SECRET
  })

  it('does not register the mock token endpoint in production', async () => {
    const res = await fetch(`${ctx.baseUrl}/api/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice' })
    })
    expect(res.status).toBe(404)
  })
})
