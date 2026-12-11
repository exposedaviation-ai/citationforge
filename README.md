# CITATIONFORGE — Website

**Tagline:** *Be the Answer. Earn the Citation.*  
**Positioning:** International AI Search Visibility agency helping businesses improve their discoverability across search engines and AI-powered search experiences.

## Project Structure

- `index.html` — Semantic HTML5 document containing all 10 agency website sections, inline SVG brand marks/illustrations, and accessible ARIA attributes.
- `styles.css` — Custom CSS design system implementing the CITATIONFORGE color palette (`#102D25`, `#D5A64A`, `#F7F5EF`, `#202522`, `#287A5B`), `Space Grotesk` + `Inter` typography, responsive layouts, and reduced-motion support.
- `script.js` — Vanilla JavaScript handling navigation drawer controls, scroll-spy active links, hero methodology tabs, package selection pre-fill, sample work filtering, sample architecture modal, FAQ accordion, local enquiry brief validation/export, and scroll reveal animations.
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

## Service Packages Included

1. **AI Visibility Audit** — `$149` (One-time diagnostic)
2. **AI Visibility Growth** — `$499` (One-time implementation sprint)
3. **AI Visibility Partner** — `$750/month` (Ongoing advisory & optimization)

## Transparency & Content Standards

- **Sample Projects:** All portfolio entries (*Meridian Ledger*, *Vespera Advisory*, *Kestrel Acoustic*) are explicitly labeled as **Sample Work / Demonstration Concepts** created to illustrate architecture and methodology—not client engagements or claimed client results.
- **No Guarantees:** The site explicitly notes that search algorithms and generative AI models are probabilistic systems and that CitationForge never guarantees specific citations, rankings, or traffic outcomes.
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
