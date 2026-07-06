import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { analyzeContent, getMockToken } from '../src/api/client.js'

function jsonResponse({ ok = true, status = 200, body = {} }) {
  return { ok, status, json: async () => body }
}

describe('analyzeContent', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('POSTs to /api/analyze with the bearer token and body, returning the parsed result', async () => {
    const scorecard = { overallScore: 88 }
    fetch.mockResolvedValue(jsonResponse({ body: scorecard }))

    const result = await analyzeContent('Two Sum', 'hash map', 'tok-123')

    expect(result).toEqual(scorecard)
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('http://localhost:3000/api/analyze')
    expect(options.method).toBe('POST')
    expect(options.headers.Authorization).toBe('Bearer tok-123')
    expect(JSON.parse(options.body)).toEqual({ problemTitle: 'Two Sum', explanation: 'hash map' })
  })

  it('returns the fallback scorecard when the backend responds 503 with fallback=true', async () => {
    const fallback = { fallback: true, message: 'Analysis unavailable. Please try again shortly.' }
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 503, body: fallback }))

    const result = await analyzeContent('T', 'E', 'tok')
    expect(result).toEqual(fallback)
  })

  it('throws with the backend message on a non-503 error response', async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 400, body: { message: 'bad input' } }))

    await expect(analyzeContent('T', 'E', 'tok')).rejects.toThrow('bad input')
  })

  it('throws a 503 error (not the fallback) when fallback flag is absent', async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 503, body: { message: 'server down' } }))

    await expect(analyzeContent('T', 'E', 'tok')).rejects.toThrow('server down')
  })

  it('throws a generic message when the error body has no message', async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 500, body: {} }))

    await expect(analyzeContent('T', 'E', 'tok')).rejects.toThrow('Request failed')
  })
})

describe('getMockToken', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the token from a successful response', async () => {
    fetch.mockResolvedValue(jsonResponse({ body: { token: 'minted-token' } }))

    const token = await getMockToken('alice')

    expect(token).toBe('minted-token')
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('http://localhost:3000/api/auth/token')
    expect(JSON.parse(options.body)).toEqual({ username: 'alice' })
  })

  it('throws with the backend message on failure', async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 500, body: { message: 'nope' } }))

    await expect(getMockToken('alice')).rejects.toThrow('nope')
  })

  it('throws a generic message when the error body has no message', async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: false, status: 500, body: {} }))

    await expect(getMockToken('alice')).rejects.toThrow('Failed to obtain mock token')
  })
})
