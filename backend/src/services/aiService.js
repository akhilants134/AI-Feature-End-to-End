// backend/src/services/aiService.js
// CONSTRAINT 3: Token logging on every AI call — do not remove the [AI_USAGE] log.
// CONSTRAINT 5: Fallback response on LLM failure — do not remove the try/catch.

import fetch from 'node-fetch'
import { buildPrompt } from '../utils/promptBuilder.js'

// Change this to your chosen model
// Options: 'openai/gpt-4o-mini', 'google/gemini-2.0-flash', 'anthropic/claude-haiku-3-5'
const MODEL = 'openai/gpt-4o-mini'
const TIMEOUT_MS = 15000

export function validateEnv() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error(
      'OPENROUTER_API_KEY is required. Add it to .env locally and to Render Environment in production.'
    )
  }
  if (!process.env.JWT_SECRET) {
    throw new Error(
      'JWT_SECRET is required. Add it to .env locally and to Render Environment in production.'
    )
  }
}

// Replace 'userInput' parameter with whatever your feature receives
// userId comes from req.user.id (set by authMiddleware)
export async function callAI(userInput, userId) {
  // CONSTRAINT 5: AbortController timeout
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    // CONSTRAINT 2: Get messages from promptBuilder (not constructed here)
    const messages = buildPrompt(userInput)

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',  // Deployment/frontend URL for attribution
        'X-Title': 'AlgoExplain'                                              // Feature application name
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        max_tokens: 800,   // Raised to handle larger JSON analysis reports safely
        temperature: 0.2   // Keep low for consistent JSON schema responses
      }),
      signal: controller.signal
    })

    clearTimeout(timeoutId)  // Always clear on success

    if (!response.ok) {
      const errorBody = await response.text()
      throw new Error(
        `OpenRouter API returned HTTP ${response.status}: ${errorBody.slice(0, 200)}`
      )
    }

    const data = await response.json()

    // CONSTRAINT 3: Token logging on every successful call
    if (data.usage) {
      console.log('[AI_USAGE]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        model: MODEL,
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
        endpoint: 'algo-explain-grader'
      }))
    }

    if (!data.choices || !data.choices[0]) {
      throw new Error(`Unexpected API response: ${JSON.stringify(data)}`)
    }

    const content = data.choices[0].message.content

    try {
      // Clean up markdown block wraps if LLM accidentially returns them
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      }
      if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      return JSON.parse(cleanContent.trim())
    } catch (parseErr) {
      // Non-JSON model output can't populate the scorecard schema.
      // Log the raw content and return the fallback shape so the controller
      // and frontend treat it as a graceful degradation instead of a broken result.
      console.error('[AI_PARSE_ERROR]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        endpoint: 'algo-explain-grader',
        error: parseErr.message,
        contentSnippet: content.slice(0, 200)
      }))
      return {
        success: false,
        fallback: true,
        message: 'Analysis unavailable. Please try again shortly.'
      }
    }

  } catch (err) {
    clearTimeout(timeoutId)  // Always clear in catch too

    if (err.name === 'AbortError') {
      console.error('[AI_TIMEOUT]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        endpoint: 'algo-explain-grader',
        timeoutMs: TIMEOUT_MS
      }))
    } else {
      console.error('[AI_ERROR]', JSON.stringify({
        timestamp: new Date().toISOString(),
        userId,
        endpoint: 'algo-explain-grader',
        error: err.message
      }))
    }

    // CONSTRAINT 5: Fallback — never crash, always return this shape
    const errorType = err.name === 'AbortError' ? 'timeout' : 'api_error'
    return {
      success: false,
      fallback: true,
      errorType,
      message: errorType === 'timeout'
        ? `Analysis timed out after ${TIMEOUT_MS / 1000}s. Please try again shortly.`
        : 'Analysis unavailable. Please try again shortly.'
    }
  }
}
