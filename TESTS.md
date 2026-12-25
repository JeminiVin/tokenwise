
# TokenWise — Automated Testing

## 1. Testing Overview

TokenWise uses automated tests to verify cost calculations, optimization behavior, workload validation, and important application logic.

The testing setup uses Vitest and TypeScript.

The goal is to catch incorrect calculations and unexpected input before changes are deployed.

## 2. Test Commands

Run the following commands from the project root:

```bash
npm install
npm test
npm run lint
npm run build
```

- `npm test` executes the automated test suite.
- `npm run lint` checks code quality and common errors.
- `npm run build` verifies that the application can compile for production.

## 3. Cost Engine Test Coverage

The cost engine is implemented in:

`lib/cost-engine.ts`

The automated tests cover the following scenarios:

| Test | What it verifies |
|---|---|
| Baseline cost calculation | Calculates input and output token costs using configured model pricing. |
| Monthly request volume | Accounts for the number of requests when estimating token consumption. |
| Prompt caching | Calculates estimated savings for eligible repeated input tokens. |
| Batch processing | Applies the configured batch discount to eligible workload volume. |
| Model recommendations | Evaluates alternative models according to configured quality tiers. |
| No double-counting | Checks that optimization savings are not counted more than once. |
| Unknown model handling | Handles a workload without a matching pricing entry. |
| Aggregate totals | Calculates combined monthly and annual cost estimates across workloads. |

## 4. Workload Validation

Workload input validation uses Zod schemas.

Validation is intended to reject:

- Missing required workload fields.
- Invalid numeric values.
- Negative request or token counts.
- Caching percentages outside the supported range.
- Batch percentages outside the supported range.
- Empty workload collections.
- Excessively large workload collections.

## 5. API Validation and Protection

The API endpoints include validation and request protection.

### Lead API

`POST /api/leads`

Checks include:

- Email format validation.
- Maximum input lengths.
- Report URL validation.
- Request body size restriction.
- Per-IP rate limiting.
- Graceful handling of database and email errors.

### Report API

`POST /api/reports`

Checks include:

- Required workload fields.
- Numeric bounds.
- Maximum of 50 workloads.
- Request body size restriction.
- Per-IP rate limiting.
- Database error handling.

## 6. LLM Output Validation Status

TokenWise currently uses deterministic rule-based Smart Intake rather than an external LLM.

Therefore, there are no production LLM responses or LLM output-validation tests to report.

The current implementation validates extracted workload data before using it in the cost engine.

Future LLM integration should include tests for:

1. Valid structured JSON output.
2. Missing or invalid required fields.
3. Invalid numerical values.
4. Malformed model responses.
5. Fallback to manual workload entry.

## 7. Manual Verification

The following integration flows have also been manually checked during development:

- Workload entry and result generation.
- Smart Intake extraction using a natural-language example.
- Supabase lead persistence.
- Resend report email delivery.
- Public report URL access.
- Dynamic Open Graph image rendering.
- Lead rate-limit rejection after the configured request threshold.

Report creation rate limiting has been implemented and should also be verified against the deployed endpoint.

## 8. Testing Limitations

Passing automated tests does not guarantee that every provider price or optimization assumption is accurate.

Provider-specific pricing, caching eligibility, and actual production billing should be reviewed against official documentation.

LLM response validation remains future work because the current Smart Intake implementation does not call an LLM.
