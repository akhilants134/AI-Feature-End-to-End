// backend/src/utils/promptBuilder.js
// =====================================================================
// CONSTRAINT 2: ALL prompt logic must live in this file.
// Your routes and controllers must NOT contain system instructions,
// message arrays, or prompt templates. Only this file builds prompts.
// =====================================================================

// Replace this with your specific system instruction.
// Be precise: tell the LLM exactly what role it plays,
// what it analyses, and what JSON structure to return.
const SYSTEM_PROMPT = `You are an expert technical interviewer assessing a candidate's verbal/written explanation of an algorithm problem solution.
Your task is to analyze the candidate's explanation for a specific coding problem and return a structured JSON report.

Analyze the explanation based on the following rubric:
1. bruteForceExplanation: Did they describe a brute force approach or starting point? (high/medium/low/none)
2. optimalApproachDescription: Did they clearly describe the optimal algorithm approach? (high/medium/low)
3. complexityExplanation: Did they state and correctly justify both Time Complexity and Space Complexity? (high/medium/low)

Return ONLY a JSON object with exactly these fields:
{
  "problemTitle": "The title of the coding problem",
  "readability": "good OR average OR poor",
  "logicCorrectness": "clear OR unclear OR incorrect",
  "complexityAnalysis": "missing OR incorrect OR accurate",
  "overallScore": 85,
  "rubricScores": {
    "bruteForceExplanation": "high OR medium OR low",
    "optimalApproachDescription": "high OR medium OR low",
    "complexityExplanation": "high OR medium OR low"
  },
  "keyStrengths": ["list of 1-2 major strengths in their explanation"],
  "improvements": ["list of 1-2 concrete, actionable improvements they can make"],
  "suggestedExplanationSnippet": "A short (1-2 sentences) example showing how they could improve or rephrase a weak part of their explanation.",
  "confidence": "high OR medium OR low"
}
Return ONLY valid JSON. No markdown block formatting (e.g. no \`\`\`json). No explanation. No other text.`

// Strip sequences that could be interpreted as role/instruction boundaries
function sanitizeUserText(text) {
  return text
    .replace(/```/g, '')
    .replace(/<\|.*?\|>/g, '')
    .replace(/\b(system|assistant)\s*:/gi, '')
    .trim()
}

// Called by aiController — receives the validated user input object { problemTitle, explanation }
// Returns the messages array for the OpenRouter API call
export function buildPrompt(userInput) {
  const { problemTitle, explanation } = userInput
  return [
    {
      role: 'system',
      content: SYSTEM_PROMPT
    },
    {
      role: 'user',
      content: `Problem Title: ${sanitizeUserText(problemTitle)}\n\nCandidate's Explanation:\n${sanitizeUserText(explanation)}`
    }
  ]
}

// Export SYSTEM_PROMPT for testing and documentation
export { SYSTEM_PROMPT }
