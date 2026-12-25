
# TokenWise — System Architecture

## 1. Overview

TokenWise is a full-stack LLM cost intelligence application built with Next.js, React, TypeScript, and Supabase.

The application allows users to describe AI workloads, estimate their current API spending, explore optimization opportunities, and generate shareable reports.

The architecture uses Next.js App Router for frontend routes and server-side API handlers.

## 2. High-Level Architecture

```text
                 USER
                  |
                  v
          NEXT.JS APPLICATION
                  |
          +-------+-------+
          |               |
          v               v
      ANALYZER         RESULTS UI
          |               |
          v               v
    SMART INTAKE      COST ENGINE
    (Rule-based)      (TypeScript)
                          |
                          v
                  OPTIMIZATION RESULTS
                          |
                +---------+---------+
                |                   |
                v                   v
           LEAD API             REPORT API
                |                   |
                v                   v
             RESEND              SUPABASE
                |
                v
           EMAIL REPORT LINK
```

## 3. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js and React | Application UI and routing |
| Language | TypeScript | Type safety |
| Styling | Bootstrap and CSS | Responsive interface |
| Validation | Zod | API input validation |
| Cost Engine | TypeScript | Cost and savings calculations |
| Database | Supabase | Leads and report persistence |
| Email | Resend | Report delivery |
| Charts | Recharts | Cost visualization |
| Deployment | Vercel | Production hosting |
| Testing | Vitest | Automated tests |

## 4. Application Modules

### 4.1 Homepage

The homepage introduces TokenWise and directs visitors to the workload analyzer.

Route: `/`

### 4.2 Workload Analyzer

Route: `/analyze`

Users can:

- Select an AI provider and model.
- Enter monthly request volume.
- Configure input and output tokens.
- Select workload task and quality requirements.
- Configure caching and batch eligibility.
- Add multiple workloads.
- Use plain-English Smart Intake.

Smart Intake currently uses local rule-based parsing. It does not call an external LLM API.

### 4.3 Cost Engine

File: `lib/cost-engine.ts`

The cost engine:

1. Reads workload configuration.
2. Finds the matching model in the pricing catalog.
3. Estimates baseline input and output token costs.
4. Estimates eligible caching savings.
5. Estimates batch processing savings.
6. Evaluates alternative model recommendations.
7. Calculates optimized monthly and annual costs.

Pricing and optimization results are estimates based on configured assumptions, not guaranteed provider invoices.

### 4.4 Results Dashboard

Route: `/results`

Displays:

- Current estimated monthly spend.
- Optimized monthly spend.
- Estimated savings.
- Annual savings projection.
- Workload-level recommendations.
- Optimization breakdown.
- Share and print report actions.
- Lead capture form.

### 4.5 Lead API

Route: `POST /api/leads`

Responsibilities:

- Validate lead details with Zod.
- Validate the supplied report URL.
- Apply per-IP rate limiting.
- Store lead details in Supabase.
- Send the report link through Resend.
- Return delivery status.

Contact information is stored separately from public report data.

### 4.6 Report API

Route: `POST /api/reports`

Responsibilities:

- Validate workload data.
- Limit workload count and request size.
- Apply per-IP rate limiting.
- Store workload-only report data in Supabase.
- Return a unique public report URL.

### 4.7 Public Report

Route: `/report/[id]`

The public report page retrieves the stored workload data and displays the report without requiring authentication.

The public report does not expose lead contact details.

### 4.8 Social Preview

Route: `/report/[id]/opengraph-image`

Generates a dynamic Open Graph image using report information and estimated savings.

The report layout provides metadata for social sharing.

## 5. Data Flow

### Workload Analysis

1. User enters workload details.
2. Analyzer validates the input.
3. Valid workload data is passed to the results page.
4. Cost engine calculates baseline and optimized estimates.
5. Results are rendered in the dashboard.

### Report Sharing

1. User selects Share Report.
2. Frontend sends workload data to `/api/reports`.
3. API validates and rate-limits the request.
4. Supabase stores the workload-only report.
5. API returns a unique report URL.
6. User can open or copy the link.

### Lead Capture and Email

1. User submits contact information.
2. Frontend creates or reuses a shareable report.
3. Lead API validates the request.
4. Lead details are saved in Supabase.
5. Resend sends an email containing the report link.
6. API returns whether email delivery was accepted.

## 6. Database Design

### Leads

Stores contact information separately.

Fields include:

- `id`
- `email`
- `full_name`
- `company`
- `role`
- `created_at`

### Shareable Reports

Stores public workload report data.

Fields include:

- `id`
- `report_data`
- `created_at`

The `report_data` JSON object contains workload information.

### Rate Limiting

A PostgreSQL function named `check_lead_rate_limit` maintains request counters using a key and configured request limit.

Separate key prefixes are used for lead and report requests.

## 7. Security and Validation

- Zod validates incoming API payloads.
- Workload arrays and request sizes are limited.
- Report URLs are checked against the configured application origin.
- Supabase server-side secret keys are used only in server routes.
- Public reports exclude contact information.
- Per-IP rate limits reduce repeated submissions.
- Environment files are excluded from source control.

## 8. Deployment Architecture

The production application is hosted on Vercel.

Supabase provides database persistence and rate-limit storage. Resend provides transactional email delivery.

Production environment variables are configured through the hosting platform rather than committed to Git.

## 9. Known Limitations

- Smart Intake uses deterministic parsing instead of an LLM.
- Model prices require manual maintenance and verification.
- Caching and batch savings use simplified assumptions.
- Public reports are accessible to anyone possessing their unique URL.
- Provider billing and actual production usage can differ from estimates.

## 10. Future Improvements

- LLM-powered workload extraction with strict schema validation and spending limits.
- Automated model pricing updates.
- More detailed provider-specific caching calculations.
- Advanced routing recommendations.
- Usage analytics and historical cost tracking.
