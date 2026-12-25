
# TokenWise — LLM Cost Optimizer

**Stop overpaying for AI intelligence.**

TokenWise is an LLM cost intelligence platform that helps developers, founders, and engineering teams understand their AI workload spending and identify potential cost optimization opportunities.

It analyzes model usage, token volumes, prompt caching, and batch processing to estimate current and optimized costs.

## Live Demo

- **Application:** https://tokenwise-nine-red.vercel.app
- **GitHub:** https://github.com/JeminiVin/tokenwise

## Features

- **Workload Analysis:** Configure multiple AI workloads, providers, models, request volumes, and token usage.
- **Smart Intake:** Describe workloads in plain English and extract structured fields using local rule-based parsing.
- **Cost Estimation:** Calculate estimated costs using the configured model pricing catalog.
- **Optimization Recommendations:** Explore model alternatives, prompt caching, and batch processing opportunities.
- **Results Dashboard:** View estimated monthly costs, savings, and annual projections.
- **Lead Capture:** Store contact details securely using Supabase.
- **Email Reports:** Send report links through Resend.
- **Shareable Reports:** Generate public report URLs without exposing contact information.
- **Dynamic Open Graph Images:** Generate social preview images for shared reports.
- **Abuse Protection:** Apply per-IP rate limits to lead submissions and report creation.

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Bootstrap, Custom CSS |
| Backend | Next.js API Routes |
| Database | Supabase |
| Validation | Zod |
| Email | Resend |
| Charts | Recharts |
| Icons | Lucide React |
| Deployment | Vercel |
| Testing | Vitest |

## Application Flow

1. User enters workload details manually or through Smart Intake.
2. Workload data is validated.
3. The cost engine calculates estimated current and optimized spending.
4. Results and optimization recommendations are displayed.
5. Users can generate a shareable report.
6. Users can submit contact details and receive the report link by email.

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- Supabase project
- Resend account for email delivery

### Installation

Clone the repository:

```bash
git clone https://github.com/JeminiVin/tokenwise.git
cd tokenwise
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL="TokenWise <onboarding@resend.dev>"

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never commit `.env.local` or expose server-side secret keys.

### Run Locally

```bash
npm run dev
```

Open http://localhost:3000.

### Quality Checks

```bash
npm run lint
npm test
npm run build
```

## Database Setup

TokenWise uses Supabase for lead storage, shareable reports, and rate limiting.

Configure the required database tables and the `check_lead_rate_limit` PostgreSQL function before using the corresponding API endpoints.

## Project Structure

```text
tokenwise/
├── app/
│   ├── api/
│   │   ├── leads/
│   │   └── reports/
│   ├── analyze/
│   ├── report/
│   ├── results/
│   └── page.tsx
├── lib/
│   ├── cost-engine.ts
│   └── supabase.ts
├── public/
├── .github/
├── package.json
└── README.md
```

## Engineering Trade-offs

1. **Rule-based Smart Intake:** Local parsing avoids external AI API costs and latency, but it does not provide the contextual understanding of an LLM-based parser.
2. **Estimated Pricing:** Calculations depend on the configured pricing catalog. Actual provider invoices may differ due to usage patterns and provider-specific billing rules.
3. **Prompt Caching:** Savings estimates use simplified assumptions. Actual cache eligibility and pricing depend on provider requirements.
4. **Public Reports:** Shareable reports contain workload information only; contact details are stored separately.
5. **Server-side Rate Limiting:** Supabase-backed counters provide shared rate-limit state across server instances, with per-IP limits for lead and report endpoints.

## Screenshots

Add at least three genuine screenshots from the running application:

- `docs/screenshots/homepage.png`
- `docs/screenshots/analyzer.png`
- `docs/screenshots/results.png`

## Demo Video

Add your recorded product walkthrough link here:

`[Add demo video URL]`

## Future Improvements

- LLM-powered structured workload extraction with bounded usage.
- Automated pricing catalog updates.
- CSV usage imports.
- More detailed provider-specific caching and routing estimates.
- Usage analytics and price-change alerts.

## License

This project was built as part of a Web Development Intern assignment.
