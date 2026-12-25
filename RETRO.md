
# TokenWise — Engineering Retrospective

This retrospective documents the technical challenges, implementation decisions, development process, and lessons learned while building TokenWise for the Credex Web Development Intern assignment.

## 1. What was the hardest bug you hit, and how did you find it?

One of the most challenging issues during development was a Next.js prerendering error involving the dynamic public report route.

The application used a dynamic route to display individual shareable reports. During the production build, Next.js reported an issue related to accessing route parameters through `useParams()` in a Client Component without an appropriate Suspense boundary.

Initially, I suspected that the issue was related to the report API response or the database query. However, after reviewing the build output and the component structure, I identified that the problem was related to how the dynamic route parameters were being accessed during prerendering.

I separated the route-level component from the component that depended on the dynamic parameters and introduced a Suspense boundary around the appropriate client-side content. I then ran the production build again and verified that the route could be generated successfully.

Another important debugging experience involved workload parsing. A natural-language workload description initially produced an incorrect input-token value. Resetting the form and testing the parser again helped isolate the issue to the extraction logic rather than the cost engine.

These experiences taught me to investigate the actual source of an error instead of immediately changing unrelated code. I also learned that a successful development server does not guarantee a successful production build.

## 2. Describe a decision you reversed during the week, and what changed your mind.

An important product decision involved how to implement Smart Intake.

The assignment described an AI-powered intake experience in which users could describe their workloads in plain English and receive structured workload data. An LLM-based implementation would have been a natural approach, but it would also introduce an external API dependency, API credentials, latency, and usage-cost considerations.

I decided to implement local rule-based parsing instead. This allowed the application to extract supported details such as provider, model, request volume, token counts, caching percentage, and batch eligibility without requiring an external AI service.

This was a deliberate trade-off rather than a claim that deterministic parsing is equivalent to an LLM.

The decision was influenced by the limited development timeline and the goal of keeping the application functional without requiring users to configure an additional AI API key.

The implementation is useful for structured descriptions that match the supported patterns, but it has limitations when interpreting ambiguous language or complex descriptions.

In a future version, I would introduce an LLM-powered parser behind a server-side API with strict output validation, bounded usage, and a manual editing fallback. I would retain the existing deterministic parser as a fallback rather than removing it.

This decision taught me that a simpler implementation can be valuable when its limitations are clearly understood and communicated.

## 3. How did your intake prompt evolve? Show one input that broke an early version and how you fixed it.

TokenWise currently uses local rule-based Smart Intake rather than an external LLM. Therefore, I did not develop or deploy a production LLM intake prompt or claim to have tested an LLM prompt through the application.

Instead, the intake logic evolved through testing natural-language examples and improving the extraction rules.

One useful test input was:

"We use GPT-4o for 40,000 requests per month, with 2,000 input tokens and 500 output tokens per request. 30% of input tokens are repeated and 20% of requests can be processed asynchronously."

An early extraction attempt produced an incorrect input-token value of 3,983 instead of 2,000. This showed that a numeric extraction rule could accidentally select an unrelated number from the description.

I investigated the issue by checking which numbers the parser matched and how the extracted values were assigned to workload fields. I then refined the matching logic to associate values with their surrounding labels and tested the same description again.

After resetting the form and repeating the extraction, the expected values were populated: 40,000 monthly requests, 2,000 input tokens, 500 output tokens, 30% caching, and 20% batch eligibility.

I also added structured validation so extracted workload data could be checked before it was used by the application.

The main lesson was that extracting numbers is not enough; the parser must understand their context. Future LLM integration would require an explicit schema, validation of model output, and tests for incomplete or ambiguous responses.

## 4. How did you use AI coding tools? What did you not trust them with, and when were they wrong?

I used ChatGPT as a development assistant throughout the project. My main use cases included understanding technical errors, reviewing implementation approaches, generating initial code structures, improving UI components, and debugging Next.js API routes.

It was particularly useful when working with TypeScript validation, Supabase integration, dynamic report routes, and the cost calculation logic. I also used it to reason about the interaction between the frontend, database, and transactional email service.

However, I did not treat generated code as automatically correct. I reviewed important changes, ran the linter, executed automated tests, and performed production builds before considering an implementation complete.

One example was the workload extraction issue. An initial implementation appeared to identify the relevant numbers, but a test description resulted in an incorrect input-token value. This demonstrated that code that looks reasonable can still fail with realistic input.

I also learned not to rely solely on generated explanations for pricing. Model prices, caching rules, and batch discounts must be checked against official provider documentation.

For sensitive operations, I kept server-side credentials in environment variables rather than placing them in client-side code or committing them to GitHub.

My approach was to use AI for faster iteration while retaining responsibility for testing, understanding, and verifying the final implementation.

## 5. Self-rating

The following ratings are my personal assessment of the development process.

| Area | Rating | Reasoning |
|---|---:|---|
| Discipline | 7/10 | I continued working through multiple implementation and debugging tasks and maintained progress toward deployment. |
| Code quality | 7/10 | I used TypeScript, Zod validation, reusable modules, and automated checks, while recognizing that further refactoring and test coverage are needed. |
| Design sense | 8/10 | I focused on a consistent dark interface, clear hierarchy, responsive layouts, and a polished results experience. |
| Problem-solving | 8/10 | I investigated build errors, parser issues, database integration, and API protection instead of stopping at the first failure. |
| Product thinking | 7/10 | I considered report sharing, lead capture, email delivery, privacy, and the practical value of cost optimization, while recognizing that Smart Intake remains a limited implementation. |

### Final Reflection

Building TokenWise helped me understand how frontend development, backend APIs, database persistence, cost calculations, and deployment fit together in a practical product.

The most valuable lesson was that shipping a working application requires more than implementing visible features. Validation, testing, security, documentation, and honest communication about limitations are equally important.

There are still areas I would improve, especially actual LLM-powered intake, provider-specific pricing verification, and more comprehensive automated testing. These are clear opportunities for the next iteration of TokenWise.
