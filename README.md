# CITATIONFORGE — Website

**Tagline:** *Be the Answer. Earn the Citation.*  
**Positioning:** An international Search Visibility and Optimisation Agency helping businesses improve discoverability across traditional search engines, AI-powered search experiences, and local search.

## Project Structure

- `index.html` — Semantic HTML5 document containing all agency website sections (including the dedicated Google Business Profile & Local Search Optimization service section, expanded service packages, and 16-question AI & GBP FAQ), inline SVG brand marks/illustrations, and accessible ARIA attributes.
- `styles.css` — Custom CSS design system implementing the CITATIONFORGE color palette (`#102D25`, `#D5A64A`, `#F7F5EF`, `#202522`, `#287A5B`), `Space Grotesk` + `Inter` typography, responsive layouts, and reduced-motion support.
- `script.js` — Vanilla JavaScript handling navigation drawer controls, scroll-spy active links, hero methodology tabs, package/service pre-fill, sample work filtering, sample architecture modal, FAQ category filtering and accordion controls, local enquiry brief validation/export, and scroll reveal animations.
- `README.md` — Project documentation and deployment guide.

## Brand & Design System

| Token | Hex | Usage |
| --- | --- | --- |
| Deep Forest Green | `#102D25` | Primary dark canvas, headings, primary dark controls |
| Warm Gold | `#D5A64A` | Strategic accents, primary CTA buttons, highlights |
| Soft Ivory | `#F7F5EF` | Primary light canvas, text on dark surfaces |
| Charcoal | `#202522` | Body copy on light surfaces |
| Emerald | `#287A5B` | Secondary accents, active states, verification markers |

- **Headings:** `Space Grotesk` (via Google Fonts, with system fallback)
- **Body:** `Inter` (via Google Fonts, with system fallback)

## Core Services & Packages Included

- **Services:** AI Search Visibility Audits, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), Website SEO and Content Optimization, Technical SEO and Structured Data, Google Business Profile Setup & Local Search Optimization, Local Search Optimization, and AI Search Visibility Monitoring.
- **Dedicated GBP Service Section:** Covers Eligibility Assessment (verifying in-person customer contact during stated hours; excluding online-only businesses), Profile Creation & Claiming, Profile Optimization, Reviews & Reputation, Local SEO Integration, and Ongoing Optimization—strictly aligned with Google's official eligibility and representation policies, never collecting Google passwords or verification codes, and separating optimization from guaranteed rankings.
- **Working Process & Contact Options:** Includes GBP eligibility assessment and profile optimisation in the 4-stage process and provides `Google Business Profile Setup & Local Search Optimization` as a direct enquiry option.

1. **AI Visibility Audit** — `$149` one-time (website, technical SEO, AEO/GEO, schema, brand authority, AI discoverability, GBP eligibility assessment, basic GBP audit for eligible businesses, prioritized recommendations)
2. **AI Visibility Growth** — `$499` one-time project (website optimization & agreed implementation up to 5 priority pages, AEO/GEO improvements, technical & structured data improvements, eligible GBP setup/optimization, local search improvements, final implementation report)
3. **AI Visibility Partner** — `$750/month` (ongoing website visibility optimization, AEO/GEO content strategy, eligible GBP maintenance, review management guidance, local search monitoring, monthly reporting, continuous improvement recommendations—with clearly defined monthly limits)

## Transparency & Content Standards

- **Sample Projects:** All portfolio entries (*Meridian Ledger*, *Vespera Advisory*, *Kestrel Acoustic*) are explicitly labeled as **Sample Work / Demonstration Concepts** created to illustrate architecture and methodology—not client engagements or claimed client results.
- **No Guarantees:** The site explicitly notes that search algorithms, Google Business Profile verification decisions, and generative AI models are external systems and that CitationForge never guarantees Google rankings, AI citations, leads, verification, traffic, or revenue.
- **Contact Form Behavior:** Because this is a static website with no backend server configured, submitting the enquiry form validates inputs client-side and produces a formatted, copyable enquiry brief instead of transmitting data to a server.

## Deploying to GitHub Pages

This project uses pure HTML, CSS, and vanilla JavaScript with relative asset paths (`./styles.css`, `./script.js`), so it deploys directly on GitHub Pages with no build step:

1. Push `index.html`, `styles.css`, `script.js`, and `README.md` to your GitHub repository.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch** and choose your main branch (`/` root).
4. Save and visit the published GitHub Pages URL.

## Connecting a Contact Form Backend Later

When you are ready to accept live submissions, update the `<form id="enquiry-form">` action/handler in `index.html` and `script.js` to post to your own serverless endpoint, email relay, or self-hosted form processor, and update the static preview disclosure banners accordingly.

## Local Preview

Open `index.html` directly in a browser or serve the folder locally with any static file server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
