import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// Mock the network layer and prompt builder so callAI can be exercised in isolation.
vi.mock('node-fetch', () => ({ default: vi.fn() }))
vi.mock('../src/utils/promptBuilder.js', () => ({
  buildPrompt: vi.fn(() => [{ role: 'system', content: 'sys' }, { role: 'user', content: 'usr' }])
}))

import fetch from 'node-fetch'
import { buildPrompt } from '../src/utils/promptBuilder.js'
import { callAI, validateEnv } from '../src/services/aiService.js'

function mockFetchJson(payload) {
  fetch.mockResolvedValue({ json: async () => payload })
}

const USER_INPUT = { problemTitle: 'Two Sum', explanation: 'hash map' }

describe('validateEnv', () => {
  const original = { ...process.env }

  afterEach(() => {
    process.env = { ...original }
  })

  it('throws when OPENROUTER_API_KEY is missing', () => {
    delete process.env.OPENROUTER_API_KEY
    process.env.JWT_SECRET = 'x'
    expect(() => validateEnv()).toThrow(/OPENROUTER_API_KEY/)
  })

  it('throws when JWT_SECRET is missing', () => {
    process.env.OPENROUTER_API_KEY = 'key'
    delete process.env.JWT_SECRET
    expect(() => validateEnv()).toThrow(/JWT_SECRET/)
  })

  it('does not throw when both required vars are present', () => {
    process.env.OPENROUTER_API_KEY = 'key'
    process.env.JWT_SECRET = 'secret'
    expect(() => validateEnv()).not.toThrow()
  })
})

describe('callAI', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.OPENROUTER_API_KEY = 'test-key'
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('builds the prompt from the user input and parses a clean JSON response', async () => {
    const analysis = { overallScore: 90, confidence: 'high' }
    mockFetchJson({
      usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
      choices: [{ message: { content: JSON.stringify(analysis) } }]
    })

    const result = await callAI(USER_INPUT, 'user-1')

    expect(buildPrompt).toHaveBeenCalledWith(USER_INPUT)
    expect(result).toEqual(analysis)
  })

  it('sends the request to the OpenRouter completions endpoint with the API key', async () => {
    mockFetchJson({ choices: [{ message: { content: '{}' } }] })

    await callAI(USER_INPUT, 'user-1')

    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions')
    expect(options.method).toBe('POST')
    expect(options.headers.Authorization).toBe('Bearer test-key')
  })

  it('logs [AI_USAGE] with token counts on a successful call', async () => {
    mockFetchJson({
      usage: { prompt_tokens: 5, completion_tokens: 7, total_tokens: 12 },
      choices: [{ message: { content: '{"ok":true}' } }]
    })

    await callAI(USER_INPUT, 'user-77')

    const logged = console.log.mock.calls.find(([tag]) => tag === '[AI_USAGE]')
    expect(logged).toBeDefined()
    const payload = JSON.parse(logged[1])
    expect(payload.totalTokens).toBe(12)
    expect(payload.userId).toBe('user-77')
  })

  it('strips ```json markdown fences before parsing', async () => {
    mockFetchJson({
      choices: [{ message: { content: '```json\n{"overallScore":50}\n```' } }]
    })

    const result = await callAI(USER_INPUT, 'user-1')
    expect(result).toEqual({ overallScore: 50 })
  })

  it('strips bare ``` fences before parsing', async () => {
    mockFetchJson({
      choices: [{ message: { content: '```\n{"overallScore":42}\n```' } }]
    })

    const result = await callAI(USER_INPUT, 'user-1')
    expect(result).toEqual({ overallScore: 42 })
  })

  it('returns the fallback shape and logs [AI_PARSE_ERROR] when content is not JSON', async () => {
    mockFetchJson({ choices: [{ message: { content: 'this is not json' } }] })

    const result = await callAI(USER_INPUT, 'user-1')

    expect(result).toEqual({
      success: false,
      fallback: true,
      message: 'Analysis unavailable. Please try again shortly.'
    })
    expect(console.error.mock.calls.some(([tag]) => tag === '[AI_PARSE_ERROR]')).toBe(true)
  })

  it('returns the fallback shape when the response has no choices', async () => {
    mockFetchJson({ error: 'quota exceeded' })

    const result = await callAI(USER_INPUT, 'user-1')

    expect(result.fallback).toBe(true)
    expect(console.error.mock.calls.some(([tag]) => tag === '[AI_ERROR]')).toBe(true)
  })

  it('returns the fallback shape when fetch rejects (network error)', async () => {
    fetch.mockRejectedValue(new Error('network down'))

    const result = await callAI(USER_INPUT, 'user-1')

    expect(result.fallback).toBe(true)
    expect(console.error.mock.calls.some(([tag]) => tag === '[AI_ERROR]')).toBe(true)
  })

  it('logs [AI_TIMEOUT] and returns the fallback shape on an AbortError', async () => {
    const abortErr = new Error('aborted')
    abortErr.name = 'AbortError'
    fetch.mockRejectedValue(abortErr)

    const result = await callAI(USER_INPUT, 'user-1')

    expect(result.fallback).toBe(true)
    expect(console.error.mock.calls.some(([tag]) => tag === '[AI_TIMEOUT]')).toBe(true)
  })
})
