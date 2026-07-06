// frontend/src/api/client.js
// CONSTRAINT 1: API key must NEVER appear in this file.
// The frontend calls YOUR backend. The backend calls OpenRouter.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Request failed')
  }

  return response.json()
}

export async function analyzeContent(problemTitle, explanation, token) {
  return request('/api/analyze', {
    body: { problemTitle, explanation },
    token
  })
}

export async function getMockToken(username) {
  const data = await request('/api/auth/token', {
    body: { username }
  })
  return data.token
}
