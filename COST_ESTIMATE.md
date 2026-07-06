# AI Feature Cost Estimate

## Feature
- **Name**: AlgoExplain (Technical Interview Explanation Grader)
- **Problem solved**: I prepare for technical coding interviews daily and struggle to write clear and structured verbal explanations of my algorithmic approach before coding. My AI feature solves this by scoring my raw algorithmic explanation text against a structured rubric (explaining the logic, stating the complexities, optimal approach) and returning an evaluation scorecard with recommendations.

## Token Usage (from 5 real calls in production Render logs)

| Call | Prompt Tokens | Completion Tokens | Total Tokens |
|---|---|---|---|
| 1 | 414 | 198 | 612 |
| 2 | 450 | 190 | 640 |
| 3 | 467 | 187 | 654 |
| 4 | 466 | 188 | 654 |
| 5 | 459 | 174 | 633 |
| **Average** | **451.2** | **187.4** | **638.6** |

## Model Pricing
- **Model**: `openai/gpt-4o-mini`
- **Input (Prompt)**: $0.15 per 1,000,000 tokens ($0.00000015 per token)
- **Output (Completion)**: $0.60 per 1,000,000 tokens ($0.00000060 per token)

## Cost Per Request
$$\text{Cost Per Request} = (\text{Avg Prompt} \times \frac{0.15}{1,000,000}) + (\text{Avg Completion} \times \frac{0.60}{1,000,000})$$
$$(451.2 \times 0.00000015) + (187.4 \times 0.00000060)$$
$$= 0.00006768 + 0.00011244 = \$0.00018012\text{ per request}$$

## Monthly Projection
- **Assumption**: 100 users $\times$ 5 calls/day $\times$ 30 days = 15,000 requests/month
- **Monthly cost**: $15,000 \times \$0.00018012 = \$2.70\text{ per month}$

## Rate Limit Cost Check
- **Limit**: 20 requests per user per hour
- **Max Hourly Cost**: $20 \times \$0.00018012 = \$0.0036\text{ max per user per hour}$ (well under the limit of \$0.01 per user per hour constraint)
