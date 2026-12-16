# CiteAnvil: AI Automation & Business Systems Expansion

## Strategic decision
CiteAnvil remains the parent brand with two public divisions:
1. AI Search Visibility: audits, AEO/GEO, technical and structured-data improvements, website authority and eligible local search optimisation.
2. AI Automation & Business Systems: process automation, AI assistants, CRM and sales workflows, customer experience automation, and API/custom integrations.

RonMartUGC remains a specialist UGC and performance-content business. Automation may be used internally there and documented as a demonstration, but it is not a public service division of RonMartUGC. Do not create a third standalone brand or domain until demand validates that need.

## Initial target market
Primary hypothesis: small and medium-sized B2B IT and cybersecurity consultancies in the UK, USA, Canada and Australia. Secondary segment: professional services firms. Validate through discovery calls and paid pilot work before broadening.

## Service architecture
- Automation assessment: process map, constraints, opportunity prioritisation, integration inventory, risk register and implementation roadmap.
- Implementation: scoped workflow design, build, integration, test plan, deployment and handover.
- Connected business systems: multiple workflows spanning approved business functions and applications.
- Managed automation: monitoring, maintenance, incident handling and agreed optimisation.

## First three demonstrators
1. Lead management: prospect intake, transparent sample qualification rules, consent check and recommended human routing.
2. Customer support assistant: bounded knowledge base, approved answers and explicit escalation when information is missing.
3. Business workflow automation: sample onboarding sequence with a mandatory human approval gate.

The current browser demos are illustrative simulations. They do not call an LLM, send messages, persist prospect records, connect to a CRM or execute external actions. Do not describe them as production AI systems or live integrations.

## Production architecture principles
- Start with process discovery and a measurable outcome, not a tool choice.
- Prefer deterministic workflow logic for predictable steps; use an LLM only where language understanding or generation adds clear value.
- Keep secrets server-side. Never put provider API keys in browser JavaScript or static site assets.
- Use least-privilege credentials, tenant separation, input validation, audit logs, retries, idempotency and alerting.
- Define data classification, retention, deletion, consent and subprocessors before implementation.
- Require human approval for consequential, financial, legal, security-sensitive or externally binding actions.
- Document fallback behaviour, failure ownership, recovery procedures and support boundaries.
- Test normal paths, malformed input, duplicate events, timeouts, rate limits and provider outages.

## Candidate stack (select per project)
- n8n or Make for orchestration; Zapier for simpler integrations where appropriate.
- OpenAI or Gemini APIs for approved language tasks, with data controls reviewed per client.
- WhatsApp Business Platform only where the client has the required account, permissions and approved templates.
- Prefer the client's existing CRM and identity provider.
- Use a server-side API, database and secrets manager for custom systems. Supabase may be considered when its security model and deployment fit.

No technology partnership, certification, compliance status or vendor integration should be claimed unless verified.

## Website architecture
- Existing index.html: parent-brand overview and AI Search Visibility division.
- ai-automation.html: dedicated service landing page.
- automation-demos.html: three clearly labelled interactive simulations.
- Shared styles.css: retain the CiteAnvil design system.
- Dedicated automation CSS and JS: isolate new pages and preserve the current auditor, crawler and existing interactions.

## Launch gates
1. Review and test new pages and demos on a preview branch.
2. Add navigation from homepage and cross-links to search visibility services.
3. Replace or clearly qualify homepage enquiry experience before claiming live lead capture; current form only generates a local copyable brief.
4. Build a secure server-side enquiry endpoint before accepting personal or confidential business information.
5. Validate mobile, accessibility, links, SEO metadata and browser behaviour.
6. Publish only after review; do not merge or deploy automatically without release approval.

## Commercial validation
Begin with one paid assessment or a tightly scoped workflow implementation. Record baseline and post-launch measures such as response time, manual handling time, missed follow-ups, workflow error rate and staff adoption. Obtain written permission before publishing client case studies or outcomes.
