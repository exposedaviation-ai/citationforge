import { json, sameOrigin, isAdmin } from "../../_lib/security.js";

export async function onRequestPatch({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  if (!isAdmin(request, env)) return json({ error: "Unauthorised." }, 401);
  if (!env.DB) return json({ error: "Database is not configured." }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid update." }, 400); }
  const id = typeof body.id === "string" ? body.id : "";
  const status = typeof body.status === "string" ? body.status : "";
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 4000) : "";
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["new", "contacted", "qualified", "proposal", "won", "lost"].includes(status)) {
    return json({ error: "Please provide a valid lead and status." }, 422);
  }
  const result = await env.DB.prepare("UPDATE leads SET status = ?, internal_notes = ? WHERE id = ?")
    .bind(status, notes, id).run();
  if (!result.meta?.changes) return json({ error: "Lead not found." }, 404);
  return json({ ok: true });
}
