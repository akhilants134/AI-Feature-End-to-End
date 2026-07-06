// frontend/src/api/client.js
// CONSTRAINT 1: API key must NEVER appear in this file.
// The frontend calls YOUR backend. The backend calls OpenRouter.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export async function analyzeContent(problemTitle, explanation, token) {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ problemTitle, explanation })
  })

  if (!response.ok) {
    let errorBody
    try {
      errorBody = await response.json()
    } catch {
      // Response body is not JSON — throw with HTTP status info
      throw new Error(`Request failed (HTTP ${response.status})`)
    }
    // The backend returns the graceful fallback scorecard with a 503 status.
    // Return it so the caller can render the degraded scorecard instead of an error.
    if (response.status === 503 && errorBody.fallback === true) {
      return errorBody
    }
    throw new Error(errorBody.message || `Request failed (HTTP ${response.status})`)
  }

  return response.json()
}

export async function getMockToken(username) {
  const response = await fetch(`${API_BASE}/api/auth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username })
  })

  if (!response.ok) {
    let errorMessage = `Failed to obtain mock token (HTTP ${response.status})`
    try {
      const error = await response.json()
      errorMessage = error.message || errorMessage
    } catch {
      // Response body is not JSON — use the status-based message
    }
    throw new Error(errorMessage)
  }

  const data = await response.json()
  return data.token
}
