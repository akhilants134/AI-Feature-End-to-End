import { describe, it, expect } from 'vitest'
import { buildPrompt, SYSTEM_PROMPT } from '../src/utils/promptBuilder.js'

describe('buildPrompt', () => {
  it('returns a two-message array with system then user roles', () => {
    const messages = buildPrompt({ problemTitle: 'Two Sum', explanation: 'Use a hash map.' })

    expect(Array.isArray(messages)).toBe(true)
    expect(messages).toHaveLength(2)
    expect(messages[0].role).toBe('system')
    expect(messages[1].role).toBe('user')
  })

  it('uses SYSTEM_PROMPT verbatim as the system message content', () => {
    const messages = buildPrompt({ problemTitle: 'Two Sum', explanation: 'Use a hash map.' })
    expect(messages[0].content).toBe(SYSTEM_PROMPT)
  })

  it('embeds the problem title and explanation in the user message', () => {
    const messages = buildPrompt({
      problemTitle: 'Binary Search',
      explanation: 'Halve the search space each iteration.'
    })

    expect(messages[1].content).toContain('Problem Title: Binary Search')
    expect(messages[1].content).toContain("Candidate's Explanation:")
    expect(messages[1].content).toContain('Halve the search space each iteration.')
  })

  it('produces the exact user message format (title then explanation separated by blank line)', () => {
    const messages = buildPrompt({ problemTitle: 'T', explanation: 'E' })
    expect(messages[1].content).toBe("Problem Title: T\n\nCandidate's Explanation:\nE")
  })

  it('does not throw and stringifies undefined fields when input is empty', () => {
    const messages = buildPrompt({})
    expect(messages[1].content).toContain('Problem Title: undefined')
  })

  it('SYSTEM_PROMPT instructs the model to return only JSON', () => {
    expect(SYSTEM_PROMPT).toContain('Return ONLY valid JSON')
    expect(SYSTEM_PROMPT).toContain('overallScore')
    expect(SYSTEM_PROMPT).toContain('rubricScores')
  })
})
