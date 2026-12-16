# CiteAnvil — AI Visibility & Intelligent Automation

**Positioning:** CiteAnvil helps ambitious businesses become more discoverable and operate more efficiently through AI search visibility and intelligent business automation.

## Business architecture

CiteAnvil has two service divisions:

1. **AI Search Visibility** — AI visibility audits, AEO/GEO, technical SEO, structured data, website authority, Google Business Profile and local search optimisation. The existing AI Visibility Auditor remains a distinct product and its audit data, scoring logic and crawler are not replaced by the automation work.
2. **AI Automation & Business Systems** — AI-assisted customer support, lead management, CRM and sales automation, business process automation, and application/API integrations.

The divisions can be purchased independently or combined where the client needs both discoverability and operational improvements.

## Website structure

- `index.html` — Main CiteAnvil website and division overview.
- `ai-automation/index.html` — Dedicated AI Automation service landing page.
- `ai-automation/demos/index.html` — Three interactive, browser-based demonstrations.
- `ai-automation/automation.css` — Landing page and demonstration styling.
- `ai-automation/automation.js` — Local consultation brief builder.
- `ai-automation/demos/demos.js` — Demo interactions and local browser storage.

## Demonstration systems

1. **AI Lead Management** — Captures sample leads, applies transparent qualification rules, tracks status and creates a follow-up queue.
2. **AI Customer Support Assistant** — Retrieves answers from a controlled demonstration knowledge base and creates an escalation ticket when it cannot confidently answer.
3. **Business Workflow Automation** — Simulates a new-enquiry workflow with validation, conditional routing, record creation, notification and follow-up actions.

### Demo and production boundary

The demonstrations are interactive prototypes. Demo records are stored locally in the visitor's browser and are not transmitted to CiteAnvil or any external service. The support assistant uses a curated knowledge base and deterministic retrieval in this static demonstration; it does not call a live language model. Workflow notifications and CRM updates are simulated. Production deployments require secure server-side integrations, client-specific credentials, access controls, logging, error handling, testing and an agreed data-retention policy.

## Design system

The existing forest green, warm gold, ivory and charcoal palette is retained. Typography remains Space Grotesk and Inter. The AI Automation division uses the same visual system with a distinct operational-systems layout.

## Existing AI Visibility Auditor

The existing AI Visibility Auditor, crawler backend, audit scoring, migration routines and saved audit storage are outside the scope of this website expansion. Do not rename or alter its existing storage keys or migration functions as part of the automation work.

## Deployment

The site remains a static HTML/CSS/JavaScript GitHub Pages website. No build step is required. Relative asset paths are used so the site works both at the repository Pages path and on a future custom domain.

1. Push the repository files to the configured deployment branch.
2. GitHub Pages publishes the static website from the configured branch and folder.
3. Verify the homepage, `/ai-automation/`, and `/ai-automation/demos/` routes after deployment.

## Existing visibility packages

- AI Visibility Audit — $149 one-time.
- AI Visibility Growth — $499 one-time project.
- AI Visibility Partner — $750/month.

These packages remain separate from automation implementation and managed automation pricing. Automation pricing should be scoped after discovery and delivery-cost validation.
