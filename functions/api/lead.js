import { handleLeadRequest } from "./_lead-core.js";

// Cloudflare Pages Function: POST /api/lead
// Bind LEADS_KV and/or set LEAD_WEBHOOK_URL (+ optional LEAD_WEBHOOK_TOKEN,
// ALLOWED_ORIGINS) in the Pages project settings. See README-DEPLOY.md.
export async function onRequest(context) {
  return handleLeadRequest(context.request, context.env);
}
