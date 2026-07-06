import React, { useState, useEffect } from 'react'
import { analyzeContent, getMockToken } from './api/client'

function App() {
  const [username, setUsername] = useState('candidate_alex')
  const [token, setToken] = useState('')
  const [problemTitle, setProblemTitle] = useState('Two Sum')
  const [explanation, setExplanation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [tokenLoading, setTokenLoading] = useState(false)

  // Quick examples to let the user test instantly
  const examples = [
    {
      title: 'Two Sum (Optimal O(n))',
      problem: 'Two Sum',
      text: 'To solve Two Sum optimally in O(n) time complexity, we can use a hash map. As we iterate through the array, we calculate the complement for each number: complement = target - nums[i]. We check if this complement already exists in our hash map. If it does, we return its index along with the current index. If it does not exist, we store the current number and its index in the hash map. This approach traverses the array only once, giving us O(n) time complexity, and requires O(n) space complexity to store elements in the hash map.'
    },
    {
      title: 'Two Sum (Brute Force O(n²))',
      problem: 'Two Sum',
      text: 'I will write a double for loop. The outer loop goes from 0 to array length, and the inner loop checks the next elements. If the element at the outer loop index plus the element at the inner loop index equals the target, I will return their indexes. This brute force code runs in O(n^2) time because of the nested loops, and uses O(1) auxiliary space.'
    },
    {
      title: 'Invalid Input (Non-Technical)',
      problem: 'Reverse String',
      text: 'Yesterday I went to the park and saw a couple of birds flying around. It was a beautiful sunny day and I really enjoyed having ice cream with my friends.'
    }
  ]

  // Retrieve mock token on load
  useEffect(() => {
    handleRequestToken()
  }, [])

  const handleRequestToken = async (customUser = username) => {
    setTokenLoading(true)
    setError('')
    try {
      const generatedToken = await getMockToken(customUser)
      setToken(generatedToken)
    } catch (err) {
      setError('Failed to fetch authentication token: ' + err.message)
    } finally {
      setTokenLoading(false)
    }
  }

  const loadExample = (ex) => {
    setProblemTitle(ex.problem)
    setExplanation(ex.text)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!token) {
      setError('No authentication token available. Please refresh or regenerate token.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await analyzeContent(problemTitle, explanation, token)
      
      if (response.fallback === true) {
        // Handle server fallback gracefully
        setError(response.message || 'The AI service is currently unavailable. Displaying fallback message.')
        setResult({
          problemTitle: problemTitle,
          readability: 'average',
          logicCorrectness: 'unclear',
          complexityAnalysis: 'missing',
          overallScore: 30,
          rubricScores: {
            bruteForceExplanation: 'low',
            optimalApproachDescription: 'low',
            complexityExplanation: 'low'
          },
          keyStrengths: ['Submitted for evaluation'],
          improvements: ['The AI service is experiencing difficulties. Please try again later.'],
          suggestedExplanationSnippet: 'Try refining your approach description to explicitly explain time and space complexity once the service is restored.',
          confidence: 'low',
          isFallback: true
        })
      } else if (response.success && response.result) {
        setResult(response.result)
      } else {
        throw new Error('Malformed server response format')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">AE</div>
          <div>
            <h1 className="logo-text">AlgoExplain</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Technical Interview Grader</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="auth-badge">
            <span className="auth-dot"></span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {token ? `Authenticated: ${username}` : 'No Auth'}
            </span>
          </div>
          <button 
            type="button" 
            onClick={() => {
              const newUsername = prompt('Enter candidate username:', username)
              if (newUsername && newUsername.trim()) {
                setUsername(newUsername)
                handleRequestToken(newUsername)
              }
            }}
            disabled={tokenLoading}
            className="auth-button"
          >
            {tokenLoading ? 'Connecting...' : 'Switch User'}
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="app-grid">
        {/* Left Side: Inputs & Controls */}
        <div className="glass-card">
          <h2 className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent-primary)' }}>
              <path d="M12 20h9M3 20v-8c0-2.2 1.8-4 4-4h10c2.2 0 4 1.8 4 4v8M3 12h18" />
            </svg>
            Submit Solution Explanation
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="problem-title">Coding Problem Title</label>
              <input
                id="problem-title"
                type="text"
                className="form-input"
                placeholder="e.g., Two Sum, Reverse Link List..."
                value={problemTitle}
                onChange={(e) => setProblemTitle(e.target.value)}
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="explanation">Your Solution Explanation</label>
              <textarea
                id="explanation"
                className="form-textarea"
                placeholder="Explain your approach verbally. Start with the brute force, explain the optimized approach, and detail your time and space complexities..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                maxLength={2000}
                required
              ></textarea>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                <span className="char-counter">Minimum check: tech keywords required</span>
                <span className={`char-counter ${explanation.length > 2000 ? 'error' : ''}`}>
                  {explanation.length}/2000 chars
                </span>
              </div>
            </div>

            <button 
              type="submit" 
              className="action-button" 
              disabled={loading || explanation.trim().length === 0}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 2 11 13 2 9 22 2 15 22 11 13" />
                  </svg>
                  Grade My Explanation
                </>
              )}
            </button>
          </form>

          {/* Quick Examples */}
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Quick Templates (Test Constraints)
            </h3>
            <div className="examples-grid">
              {examples.map((ex, index) => (
                <button
                  key={index}
                  type="button"
                  className="example-btn"
                  onClick={() => loadExample(ex)}
                >
                  <strong>{ex.title}</strong>
                  <div style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: '0.75rem', opacity: 0.7, marginTop: '0.25rem' }}>
                    {ex.text}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Scorecard & Results */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent-secondary)' }}>
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Evaluation Scorecard
          </h2>

          {error && (
            <div className={`alert ${result?.isFallback ? 'alert-warning' : 'alert-danger'}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flexGrow: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ width: '60%' }}>
                  <div className="skeleton-bar" style={{ height: '1.5rem', marginBottom: '0.5rem', width: '80%' }}></div>
                  <div className="skeleton-bar" style={{ height: '0.875rem', width: '40%' }}></div>
                </div>
                <div className="skeleton-bar" style={{ width: '4rem', height: '4rem', borderRadius: '50%' }}></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <div className="skeleton-bar" style={{ height: '4rem', borderRadius: '0.75rem' }}></div>
                <div className="skeleton-bar" style={{ height: '4rem', borderRadius: '0.75rem' }}></div>
                <div className="skeleton-bar" style={{ height: '4rem', borderRadius: '0.75rem' }}></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="skeleton-bar" style={{ height: '1rem', width: '100%' }}></div>
                <div className="skeleton-bar" style={{ height: '1rem', width: '90%' }}></div>
                <div className="skeleton-bar" style={{ height: '1rem', width: '95%' }}></div>
              </div>
              <div className="skeleton-bar" style={{ height: '5rem', borderRadius: '0.75rem', marginTop: 'auto' }}></div>
            </div>
          )}

          {!loading && !result && (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <h3>No Analysis Loaded</h3>
              <p style={{ maxWidth: '300px', fontSize: '0.875rem' }}>
                Fill in the solution details and click "Grade" to see your AI-powered evaluation metrics and improvement recommendations.
              </p>
            </div>
          )}

          {!loading && result && (
            <div className={result.isFallback ? 'fallback-box' : ''} style={{ display: 'flex', flexDirection: 'column', height: '100%', flexGrow: 1 }}>
              {/* Result Header */}
              <div className="result-header">
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                    {result.problemTitle || problemTitle}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Evaluation Confidence: <strong style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>{result.confidence || 'Medium'}</strong>
                  </span>
                </div>
                <div className="score-badge">
                  {result.overallScore}
                  <span className="score-label">Score</span>
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="metadata-grid">
                <div className="metadata-card">
                  <div className="metadata-label">Readability</div>
                  <div className={`metadata-value ${result.readability}`}>{result.readability}</div>
                </div>
                <div className="metadata-card">
                  <div className="metadata-label">Logic Correctness</div>
                  <div className={`metadata-value ${result.logicCorrectness}`}>{result.logicCorrectness}</div>
                </div>
                <div className="metadata-card">
                  <div className="metadata-label">Complexity</div>
                  <div className={`metadata-value ${result.complexityAnalysis}`}>{result.complexityAnalysis}</div>
                </div>
              </div>

              {/* Rubric Breakdown */}
              <h4 className="list-title" style={{ marginBottom: '0.75rem' }}>Rubric Evaluation</h4>
              <div className="rubric-list">
                <div className="rubric-item">
                  <span className="rubric-name">Brute Force Description</span>
                  <span className={`rubric-rating ${result.rubricScores?.bruteForceExplanation}`}>
                    {result.rubricScores?.bruteForceExplanation}
                  </span>
                </div>
                <div className="rubric-item">
                  <span className="rubric-name">Optimal Solution Description</span>
                  <span className={`rubric-rating ${result.rubricScores?.optimalApproachDescription}`}>
                    {result.rubricScores?.optimalApproachDescription}
                  </span>
                </div>
                <div className="rubric-item">
                  <span className="rubric-name">Complexity Justification</span>
                  <span className={`rubric-rating ${result.rubricScores?.complexityExplanation}`}>
                    {result.rubricScores?.complexityExplanation}
                  </span>
                </div>
              </div>

              {/* Strengths & Improvements */}
              <div className="strengths-improvements">
                <div className="list-container">
                  <h4 className="list-title">Key Strengths</h4>
                  {result.keyStrengths && result.keyStrengths.map((str, idx) => (
                    <div key={idx} className="list-item">{str}</div>
                  ))}
                </div>
                <div className="list-container">
                  <h4 className="list-title">Areas to Improve</h4>
                  {result.improvements && result.improvements.map((imp, idx) => (
                    <div key={idx} className="list-item">{imp}</div>
                  ))}
                </div>
              </div>

              {/* Suggested snippet */}
              <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
                <h4 className="list-title" style={{ marginBottom: '0.5rem' }}>Suggested Revision Fragment</h4>
                <div className="snippet-box">
                  {result.suggestedExplanationSnippet}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
