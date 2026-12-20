import { json, sameOrigin, isAdmin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  if (!isAdmin(request, env)) return json({ error: "Unauthorised." }, 401);
  if (!env.DB) return json({ error: "Database is not configured." }, 503);
  const result = await env.DB.prepare(`SELECT id, full_name AS fullName, work_email AS workEmail,
    website_url AS websiteUrl, package_name AS package, primary_market AS primaryMarket,
    project_notes AS projectNotes, status, internal_notes AS notes, created_at AS createdAt,
    notification_status AS notificationStatus
    FROM leads ORDER BY created_at DESC LIMIT 500`).all();
  return json({ leads: result.results || [] });
}
