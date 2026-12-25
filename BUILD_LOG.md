
# TokenWise — Six-Day Build Log

This log documents the development of TokenWise, an LLM Cost Optimizer built for the Credex Web Development Intern assignment. It records the implementation progress, technical decisions, challenges, and lessons learned during the six-day build period.

## Day 1 — 2026-12-22

**Hours worked:** Not accurately tracked.

**Shipped today:**
- Reviewed the Credex assignment brief and identified the mandatory product and engineering requirements.
- Defined the core objective: help developers and engineering teams understand LLM workload costs and identify potential optimization opportunities.
- Planned the application structure, major modules, and implementation sequence.
- Selected Next.js, React, TypeScript, Bootstrap, and Supabase as the primary technologies.

**Learned:**
- A cost optimization product needs more than a pricing calculator. It must account for workload characteristics, model selection, caching, batch processing, and transparent assumptions.
- Breaking a broad assignment into smaller deliverables makes implementation and testing easier.

**Stuck on:**
- Translating the broad product requirements into a practical implementation plan within the limited assignment timeline.

**Tomorrow:**
- Build the main application structure and start implementing the workload analyzer.

## Day 2 — 2026-12-23

**Hours worked:** Not accurately tracked.

**Shipped today:**
- Developed the TokenWise application interface and homepage.
- Implemented the workload analyzer with provider and model selection.
- Added workload configuration fields for monthly requests, input tokens, output tokens, task type, and quality requirements.
- Added caching and batch eligibility controls.
- Implemented local form persistence so workload details remain available during navigation.
- Started integrating plain-English Smart Intake using local rule-based parsing.

**Learned:**
- Persisting form state improves the experience when users move between workload configuration and results.
- Structured input validation is important because incorrect workload values can lead to misleading cost estimates.
- A deterministic parser can provide a lightweight intake experience without requiring an external AI API.

**Stuck on:**
- Extracting numeric workload details reliably from natural-language descriptions, particularly when multiple percentages and token values appear in the same input.

**Tomorrow:**
- Complete the cost calculation engine, model pricing catalog, optimization recommendations, and results dashboard.

## Day 3 — 2026-12-24

**Hours worked:** Not accurately tracked.

**Shipped today:**
- Implemented the TypeScript cost calculation engine.
- Added model pricing data and workload-level cost calculations.
- Implemented estimated savings from prompt caching and batch processing.
- Added alternative model recommendations based on configured quality tiers.
- Developed the results dashboard with monthly spending, optimization savings, and annual projections.
- Added automated tests for important cost calculation scenarios.
- Connected Supabase for storing leads and shareable report data.
- Implemented public report retrieval and dynamic Open Graph image generation.

**Learned:**
- Optimization levers must be calculated carefully to avoid counting the same savings more than once.
- Pricing assumptions and model eligibility have a direct impact on the accuracy of cost estimates.
- Separating public workload data from contact information is important for report privacy.

**Stuck on:**
- Handling model pricing matches and ensuring that caching and batch calculations produced consistent results.
- Resolving a Next.js prerendering issue involving dynamic route parameters.

**Tomorrow:**
- Complete transactional email delivery, API protection, production deployment, and the remaining documentation.

## Day 4 — 2026-12-25

**Hours worked:** Not accurately tracked.

**Shipped today:**
- Integrated Resend for transactional delivery of shareable AI cost report links.
- Completed the lead submission flow with Supabase persistence and email delivery status.
- Added server-side input validation and report URL validation.
- Implemented per-IP rate limiting for lead submissions.
- Added rate limiting to public report creation.
- Verified the lead submission limit by confirming that excess requests receive HTTP 429.
- Ran the lint, automated test, and production build commands successfully.
- Published the project to GitHub and deployed the application on Vercel.
- Updated the project README and started the engineering documentation.

**Learned:**
- Database persistence and email delivery should be handled as separate operations so an email failure does not erase a successfully saved lead.
- Public API endpoints need request validation and rate limiting to reduce abuse.
- Production deployment requires correct environment variables and verification of external service integrations.

**Stuck on:**
- Coordinating the production configuration of Supabase and Resend with the deployed application.
- Completing all mandatory assignment documentation and ensuring that the repository meets the submission checklist.

**Tomorrow:**
- Continue the remaining engineering documentation, review automated checks, and verify the deployed application.

## Day 5 — 2026-12-26

**Hours worked:** Pending actual work.

**Shipped today:** To be updated after completing the day's work. Planned focus: complete the remaining documentation, review the pricing references, document model quality tiers, and verify the automated test coverage.

**Learned:** To be recorded after the day's work.

**Stuck on:** To be recorded after the day's work.

**Tomorrow:** Complete the remaining submission checks, review the repository history, and prepare the final submission.

## Day 6 — 2026-12-27

**Hours worked:** Pending actual work.

**Shipped today:** To be updated after completing the day's work. Planned focus: final production verification, documentation review, repository checks, and preparation of the Credex submission form.

**Learned:** To be recorded after the day's work.

**Stuck on:** To be recorded after the day's work.

**Tomorrow:** Assignment submission and any follow-up actions required by the evaluation process.
