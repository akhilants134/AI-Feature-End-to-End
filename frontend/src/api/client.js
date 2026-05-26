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
    const error = await response.json()
    throw new Error(error.message || 'Request failed')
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
    const error = await response.json()
    throw new Error(error.message || 'Failed to obtain mock token')
  }

  const data = await response.json()
  return data.token
}
