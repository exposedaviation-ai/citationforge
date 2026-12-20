# CiteAnvil secure enquiry backend

This implementation adds Cloudflare Pages Functions and D1 without changing the existing static-site build.

## What it provides

- POST /api/enquiries: validates and stores a lead, applies a database-backed limit of five enquiries per IP per hour, optionally verifies Cloudflare Turnstile, and attempts a Resend notification.
- GET /api/admin/leads: lists up to 500 leads after administrator-token authentication.
- PATCH /api/admin/lead: updates lead status and internal follow-up notes.
- /admin/: private-by-token lead dashboard. The token is held in sessionStorage for the current tab only.
- Lead states: new, contacted, qualified, proposal, won, lost.

## Cloudflare Pages configuration

1. Create a D1 database named citeanvil-leads in the same Cloudflare account and region as the Pages project.
2. In D1, run migrations/0001_create_leads.sql.
3. In the existing Pages project, add a D1 database binding:
   - Variable name: DB
   - Database: citeanvil-leads
4. Add these Production and Preview environment variables/secrets:
   - ADMIN_TOKEN (secret): generate a long random value, at least 32 bytes.
   - RATE_LIMIT_SALT (secret): another independent random value.
   - NOTIFY_EMAIL: citeanvil@gmail.com
   - RESEND_API_KEY (secret): API key from Resend.
   - EMAIL_FROM: a sender address on a domain verified in Resend.
   - TURNSTILE_SECRET_KEY (secret, optional but recommended after creating a Turnstile widget).
5. Redeploy the Pages project after adding bindings and variables.
6. Visit /admin/ and sign in with ADMIN_TOKEN.

## Email activation note

The recipient can be the temporary Gmail address. Resend still requires a permitted sender identity. For reliable production delivery, verify a sending domain in Resend and set EMAIL_FROM to that verified address. The final CiteAnvil domain decision can be made later; a separate sending domain can also be used.

## Front-end

The main website enquiry form is connected to POST /api/enquiries. The form continues to validate inputs in the browser, but the server performs its own validation and is authoritative. No lead details are stored in browser local storage.

## Security notes

- Do not commit ADMIN_TOKEN, RATE_LIMIT_SALT, RESEND_API_KEY or Turnstile secrets.
- Use a unique random ADMIN_TOKEN and rotate it if exposed.
- The dashboard is not linked from public navigation and is marked noindex. Authentication is enforced on every admin API request; hiding the page is not treated as access control.
- Rate limiting uses a hashed IP address and hourly bucket. Old rate-limit rows can be periodically pruned.
- Configure Cloudflare Turnstile and set TURNSTILE_SECRET_KEY to enable challenge verification.
- Agree a retention period and privacy notice before collecting real customer enquiries at scale.
