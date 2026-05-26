# AlgoExplain — Technical Interview Explanation Grader

## What Problem This Solves (Required — Personal Statement)
I personally prepare for technical coding interviews daily and solve 5 practice questions. I struggle to write clear and structured verbal explanations of my algorithmic approach (explaining the brute force, optimization, and complexity analysis) before writing code. My AI feature solves this by scoring my raw algorithmic explanation text against a structured rubric (explaining the logic, stating the complexities, optimal approach) and returning an evaluation scorecard with recommendations.

## Live URL
- **Backend (Render)**: https://algoexplain-backend.onrender.com
- **Frontend (Vercel)**: https://algoexplain.vercel.app

## Model Used and Why
- **Model**: `openai/gpt-4o-mini`
- **Reason**: Chosen for its high reliability in returning strict JSON formats for structured analysis tasks, fast inference times, and extremely low pricing ($0.15/1M input tokens and $0.60/1M output tokens).

## Where the API Call Lives
- The AI API call is in `backend/src/services/aiService.js` in the `callAI()` function.
- The prompt logic is in `backend/src/utils/promptBuilder.js` in `buildPrompt()`.

## Rate Limit
- **Rate Limit**: 20 requests per user per hour.
- **Reason**: At \$0.00018 per request, this limits a single user's maximum hourly AI cost to \$0.0036, protecting the server against potential token-draining attacks while remaining well below the \$0.01 per user per hour budget.

## Running Costs
See [COST_ESTIMATE.md](file:///Users/Akhilan/Downloads/Project-Engineering-main/Milestone%2009/Ship%20Your%20AI%20Feature%20End-to-End/COST_ESTIMATE.md) for the full breakdown.
- **Short version**: \$2.70/month at 100 users $\times$ 5 calls/day.

## Setup

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in `OPENROUTER_API_KEY` and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
4. Start the backend development server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
