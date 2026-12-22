// CiteAnvil lead endpoint core logic.
// Runs as a Cloudflare Pages Function at POST /api/lead.
// Storage: LEADS_KV binding (preferred inbox) and/or LEAD_WEBHOOK_URL forward.
// Secrets live in Cloudflare environment variables, never in this file or the page.

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_PER_HOUR = 10;

const INTEREST_BUDGETS = {
  "free mini-check": 0,
  "ai visibility audit (£595 founding)": 595,
  "visibility snapshot (£295)": 295,
  "citation sprint (from £1,250)": 1250,
  "visibility partner (£795–£1,995/mo)": 795,
  "white-label audits for our agency": 1500,
  "something else": 0,
};

function clean(value, maxLength) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function parseBudget(value, interest) {
  const numeric = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  if (Number.isFinite(numeric) && numeric > 0) {
    return Math.min(Math.round(numeric), 100000);
  }
  return INTEREST_BUDGETS[clean(interest, 120).toLowerCase()] ?? 0;
}

export function normaliseLead(input) {
  const interest = clean(input.interest, 120);
  // Older form shape sent one combined "business" field. Split it when needed.
  let company = clean(input.company, 160);
  let website = clean(input.website, 300);
  const business = clean(input.business, 400);
  if (!company && business) company = business.split(/[—–-]/)[0].trim().slice(0, 160);
  if (!website && business) {
    const match = business.match(/([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?/i);
    if (match) website = match[0];
  }
  return {
    name: clean(input.name, 120),
    email: clean(input.email, 254).toLowerCase(),
    company,
    website: website.replace(/^https?:\/\//i, "").replace(/\/$/, ""),
    budget: parseBudget(input.budget, interest),
    interest,
    goal: clean(input.goal || input.question, 1000),
    competitor: clean(input.competitor, 200),
    message: clean(input.message, 4000),
    source: clean(input.source, 60) || "website",
    page: clean(input.page, 300),
  };
}

export function scoreLead(lead) {
  const reasons = [];
  let score = 0;
  const add = (points, reason) => { score += points; reasons.push(`${reason} (+${points})`); };
  if (lead.website) add(25, "Has a website to audit");
  if (lead.email) add(15, "Reachable contact");
  if (lead.budget >= 595) add(35, "Budget covers the £595 founding audit");
  if (lead.budget >= 1500) add(15, "Budget reaches Citation Sprint level");
  if (/cit/i.test(lead.goal)) add(10, "Explicit AI citation goal");
  return {
    leadScore: score,
    leadTier: score >= 70 ? "hot" : score >= 40 ? "warm" : "cold",
    qualified: score >= 60,
    scoreReasons: reasons,
  };
}

export function validateLead(lead) {
  const errors = {};
  if (!lead.name) errors.name = "Please tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) {
    errors.email = "Please use a valid work email.";
  }
  if (!lead.company && !lead.website) {
    errors.company = "Please tell us your business name or website.";
  }
  return errors;
}

function jsonResponse(status, payload, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

function corsFor(request, env) {
  const origin = request.headers.get("Origin") || "";
  const url = new URL(request.url);
  const allowed = String(env.ALLOWED_ORIGINS || "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  const sameOrigin = origin === url.origin;
  if (origin && (sameOrigin || allowed.includes(origin))) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
  }
  return null; // null means: reject cross-origin browser posts
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function checkRateLimit(request, env) {
  if (!env.LEADS_KV) return true;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const hour = new Date().toISOString().slice(0, 13);
  const key = `rate:${hour}:${await sha256Hex(ip)}`;
  const current = Number((await env.LEADS_KV.get(key)) || 0);
  if (current >= RATE_LIMIT_PER_HOUR) return false;
  await env.LEADS_KV.put(key, String(current + 1), { expirationTtl: 3700 });
  return true;
}

async function forwardToWebhook(env, record, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (env.LEAD_WEBHOOK_TOKEN) headers.Authorization = `Bearer ${env.LEAD_WEBHOOK_TOKEN}`;
    const response = await fetchImpl(env.LEAD_WEBHOOK_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function handleLeadRequest(request, env = {}, fetchImpl = fetch) {
  const cors = corsFor(request, env);
  if (request.method === "OPTIONS") {
    return cors
      ? new Response(null, { status: 204, headers: cors })
      : jsonResponse(403, { ok: false, error: "Origin not allowed." }, {});
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { ok: false, error: "Use POST." }, cors || {});
  }
  if (!cors) {
    return jsonResponse(403, { ok: false, error: "Origin not allowed." }, {});
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: "Submission too large." }, cors);
  }

  let input;
  const contentType = request.headers.get("Content-Type") || "";
  try {
    if (contentType.includes("application/json")) {
      const text = await request.text();
      if (text.length > MAX_BODY_BYTES) {
        return jsonResponse(413, { ok: false, error: "Submission too large." }, cors);
      }
      input = JSON.parse(text || "{}");
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      input = Object.fromEntries((await request.formData()).entries());
    } else {
      return jsonResponse(415, { ok: false, error: "Unsupported content type." }, cors);
    }
  } catch {
    return jsonResponse(400, { ok: false, error: "Could not read that submission." }, cors);
  }

  // Spam traps: honeypot filled, or submitted implausibly fast.
  // Answer as if it worked so bots learn nothing, store nothing.
  const startedAt = Number(input.formStartedAt || 0);
  const tooFast = startedAt > 0 && Date.now() - startedAt < 1200;
  if (clean(input.website_confirm, 100) || tooFast) {
    return jsonResponse(200, { ok: true, message: "Received. We will reply with next steps." }, cors);
  }

  const lead = normaliseLead(input);
  const errors = validateLead(lead);
  if (Object.keys(errors).length) {
    return jsonResponse(422, { ok: false, error: "Please check the form.", fields: errors }, cors);
  }

  if (!(await checkRateLimit(request, env))) {
    return jsonResponse(429, { ok: false, error: "Too many submissions. Please try again later." }, cors);
  }

  const record = {
    leadId: crypto.randomUUID(),
    entity: "CiteAnvil",
    workflowId: "citeanvil-lead-to-audit",
    receivedAt: new Date().toISOString(),
    status: "new",
    ...lead,
    ...scoreLead(lead),
  };
  record.stage = record.qualified ? "audit_brief_queued" : "nurture_mini_check";

  const hasKv = Boolean(env.LEADS_KV);
  const hasWebhook = Boolean(env.LEAD_WEBHOOK_URL);
  if (!hasKv && !hasWebhook) {
    console.error("Lead endpoint is not configured: set a LEADS_KV binding or LEAD_WEBHOOK_URL.");
    return jsonResponse(503, { ok: false, error: "The form is not fully set up yet. Please email us instead." }, cors);
  }

  let stored = false;
  if (hasKv) {
    await env.LEADS_KV.put(`lead:${record.receivedAt}:${record.leadId}`, JSON.stringify(record), {
      metadata: { qualified: record.qualified, leadScore: record.leadScore, company: record.company },
    });
    stored = true;
  }

  let forwarded = false;
  if (hasWebhook) {
    forwarded = await forwardToWebhook(env, record, fetchImpl);
    if (!forwarded) console.error(`Lead webhook forward failed for ${record.leadId}; stored=${stored}`);
  }

  if (!stored && !forwarded) {
    return jsonResponse(502, { ok: false, error: "We could not save that submission. Please try again." }, cors);
  }

  return jsonResponse(201, {
    ok: true,
    leadId: record.leadId,
    message: record.qualified
      ? "Received. We will review your AI visibility and reply with next steps."
      : "Received. We will run your mini-check and reply with what it shows.",
  }, cors);
}
