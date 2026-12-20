import { json, sameOrigin, sha256, escapeHtml } from "../_lib/security.js";

const MAX = { fullName: 120, workEmail: 254, websiteUrl: 2048, package: 160, primaryMarket: 240, projectNotes: 5000 };

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
function validWebsite(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".");
  } catch { return false; }
}

async function sendNotification(env, lead) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL || !env.EMAIL_FROM) {
    return { sent: false, reason: "Email provider is not configured." };
  }
  const e = escapeHtml;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [env.NOTIFY_EMAIL],
      reply_to: lead.workEmail,
      subject: `New CiteAnvil enquiry: ${lead.fullName}`,
      html: `<h2>New website enquiry</h2><p><b>Name:</b> ${e(lead.fullName)}</p><p><b>Email:</b> ${e(lead.workEmail)}</p><p><b>Website:</b> ${e(lead.websiteUrl)}</p><p><b>Service:</b> ${e(lead.package)}</p><p><b>Markets:</b> ${e(lead.primaryMarket || "Not specified")}</p><p><b>Project context:</b></p><p>${e(lead.projectNotes).replace(/\n/g, "<br>")}</p><p>Lead ID: ${lead.id}</p>`
    })
  });
  if (!response.ok) return { sent: false, reason: `Email provider returned HTTP ${response.status}.` };
  return { sent: true };
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  if (!env.DB) return json({ error: "Enquiry service is not configured yet." }, 503);

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 12000) return json({ error: "The enquiry is too large. Please shorten the message and try again." }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Please submit a valid enquiry." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Please submit a valid enquiry." }, 400);

  // Quiet honeypot for basic automated spam.
  if (String(body.companyFax || "").trim()) return json({ ok: true, message: "Thank you. Your enquiry has been received." }, 201);

  const lead = {};
  for (const [key, limit] of Object.entries(MAX)) {
    lead[key] = typeof body[key] === "string" ? body[key].trim().slice(0, limit) : "";
  }
  lead.fullName = lead.fullName.replace(/[\u0000-\u001f\u007f]/g, "");
  lead.workEmail = lead.workEmail.toLowerCase();
  if (lead.fullName.length < 2 || !validEmail(lead.workEmail) || !validWebsite(lead.websiteUrl) || lead.projectNotes.length < 12) {
    return json({ error: "Please check your name, email, website URL and project details." }, 422);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
    if (!token) return json({ error: "Please complete the spam check and try again." }, 400);
    const form = new FormData();
    form.set("secret", env.TURNSTILE_SECRET_KEY);
    form.set("response", token);
    form.set("remoteip", request.headers.get("CF-Connecting-IP") || "");
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const result = await verify.json();
    if (!result.success) return json({ error: "Spam check failed. Please refresh and try again." }, 400);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const bucket = Math.floor(Date.now() / 3600000);
  const ipHash = await sha256(`${env.RATE_LIMIT_SALT || "citeanvil-rate-limit"}:${ip}`);
  await env.DB.prepare(`INSERT INTO rate_limits (ip_hash, bucket, hits) VALUES (?, ?, 1)
    ON CONFLICT(ip_hash, bucket) DO UPDATE SET hits = hits + 1`).bind(ipHash, bucket).run();
  const rate = await env.DB.prepare("SELECT hits FROM rate_limits WHERE ip_hash = ? AND bucket = ?").bind(ipHash, bucket).first();
  if (rate && rate.hits > 5) return json({ error: "Too many enquiries from this connection. Please try again later." }, 429);

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const record = { id, ...lead, status: "new", notes: "", createdAt };
  await env.DB.prepare(`INSERT INTO leads
    (id, full_name, work_email, website_url, package_name, primary_market, project_notes, status, internal_notes, created_at, notification_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '', ?, 'pending')`)
    .bind(id, lead.fullName, lead.workEmail, lead.websiteUrl, lead.package, lead.primaryMarket, lead.projectNotes, createdAt).run();

  let notification;
  try { notification = await sendNotification(env, record); }
  catch { notification = { sent: false, reason: "Email delivery failed." }; }
  await env.DB.prepare("UPDATE leads SET notification_status = ? WHERE id = ?")
    .bind(notification.sent ? "sent" : "failed", id).run();

  return json({
    ok: true,
    message: notification.sent
      ? "Thank you. Your enquiry has been received. We will be in touch."
      : "Thank you. Your enquiry has been safely received. Email notification is temporarily unavailable.",
    reference: id
  }, 201);
}
