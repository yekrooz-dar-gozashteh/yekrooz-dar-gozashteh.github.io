// درگاه Muse ↔ OpenAI — Cloudflare Worker (اصلاح‌شده پس از بررسی مستقل)
// وضعیت: فقط کد؛ مستقر نشده، هیچ کلیدی در آن نیست.
// Secretها: GATEWAY_TOKEN (>=32 نویسه)، OPENAI_API_KEY، GITHUB_TOKEN (فقط‌خواندنی)
// متغیرها: GITHUB_REPO، GITHUB_BRANCH، GITHUB_COMMIT_SHA (40-hex، نسخه تثبیت‌شده)، OPENAI_MODEL
// Fail-Closed در لایه فرایند: هر خطا/پاسخ نامعتبر/رد = توقف در مسیر دروازه.
// محدودیت صریح: Muse قفل فنی سطح‌ابزار ندارد؛ این کد ابزارهای بومی تولید Muse
// (تصویر/ویدئو/صدا) را از نظر فنی نمی‌بندد و ادعای جلوگیری قطعی نمی‌شود. رجوع به ARCHITECTURE-fa.md.

export const LIMITS = { maxBodyBytes: 65536, timeoutMs: 15000, rateMax: 30, rateWindowMs: 60000, dedupTtlMs: 600000, maxReferenceFiles: 20 };

// ۱) Allowlist: فقط این مسیرها/پیشوندها خواندنی‌اند؛ هر چیز دیگر بسته است.
export const GITHUB_ALLOWLIST = [
  "chatgpt-gateway/ARCHITECTURE-fa.md",
  "chatgpt-gateway/contract.json",
  "chatgpt-gateway/SKILL-CONNECTION-fa.md",
  "custom-skills/chatgpt-collaboration/SKILL.md",
  "standards/",
  "memory/",
  "approved-samples/",
];
export function isAllowedPath(p) {
  if (typeof p !== "string" || !p || p.length > 300) return false;
  if (p.startsWith("/") || p.includes("..") || p.includes("\\") || p.includes("\0")) return false;
  return GITHUB_ALLOWLIST.some((a) => (a.endsWith("/") ? p.startsWith(a) : p === a));
}

// ۴) JSON Schema سخت‌گیرانه (زیرمجموعه لازم قرارداد، بدون وابستگی خارجی)
const str = (min = 1, max = 20000) => ({ type: "string", minLength: min, maxLength: max });
const strArr = (maxItems = 100) => ({ type: "array", maxItems, items: str(1, 2000) });
export const REQUEST_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["request_id", "task_type", "user_request", "execution_plan", "constraints", "acceptance_criteria"],
  properties: {
    request_id: { type: "string", pattern: "^[A-Za-z0-9_-]{8,128}$" },
    task_type: { type: "string", enum: ["research","report","script","scene_design","visual_direction","image","image_prompt","video_prompt","editing","sound","watermark","graphics","review","new_episode"] },
    user_request: str(), execution_plan: str(),
    reference_files: { type: "array", maxItems: LIMITS.maxReferenceFiles, items: str(1, 300) },
    approved_standards: strArr(),
    constraints: { type: "object", additionalProperties: false, required: ["technical", "credit_budget"],
      properties: { technical: str(1, 2000), credit_budget: str(1, 500) } },
    acceptance_criteria: { ...strArr(), minItems: 1 },
  },
};
export const RESPONSE_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["request_id", "status", "issues", "required_changes", "acceptance_criteria"],
  properties: {
    request_id: { type: "string", pattern: "^[A-Za-z0-9_-]{8,128}$" },
    status: { type: "string", enum: ["approved", "needs_changes", "rejected"] },
    issues: strArr(), required_changes: strArr(),
    acceptance_criteria: { ...strArr(), minItems: 1 },
    notes: str(0, 2000),
  },
};
export function validateSchema(schema, v, path = "$") {
  const errs = [];
  if (schema.enum && !schema.enum.includes(v)) errs.push(`${path}:enum`);
  if (schema.type === "object") {
    if (!v || typeof v !== "object" || Array.isArray(v)) return [`${path}:type`];
    for (const k of schema.required || []) if (!(k in v)) errs.push(`${path}.${k}:required`);
    if (schema.additionalProperties === false)
      for (const k of Object.keys(v)) if (!(k in (schema.properties || {}))) errs.push(`${path}.${k}:additional`);
    for (const [k, s] of Object.entries(schema.properties || {}))
      if (k in v) errs.push(...validateSchema(s, v[k], `${path}.${k}`));
  } else if (schema.type === "array") {
    if (!Array.isArray(v)) return [`${path}:type`];
    if (schema.minItems != null && v.length < schema.minItems) errs.push(`${path}:minItems`);
    if (schema.maxItems != null && v.length > schema.maxItems) errs.push(`${path}:maxItems`);
    v.forEach((item, i) => errs.push(...validateSchema(schema.items, item, `${path}[${i}]`)));
  } else if (schema.type === "string") {
    if (typeof v !== "string") return [`${path}:type`];
    if (schema.minLength != null && v.length < schema.minLength) errs.push(`${path}:minLength`);
    if (schema.maxLength != null && v.length > schema.maxLength) errs.push(`${path}:maxLength`);
    if (schema.pattern && !new RegExp(schema.pattern).test(v)) errs.push(`${path}:pattern`);
  }
  return errs;
}
// ۳) approved فقط با issues و required_changes خالی و همه فیلدها معتبر
export function validateReview(obj, requestId) {
  if (validateSchema(RESPONSE_SCHEMA, obj).length) return false;
  if (obj.request_id !== requestId) return false;
  if (obj.status === "approved" && (obj.issues.length || obj.required_changes.length)) return false;
  if (obj.status !== "approved" && !obj.issues.length && !obj.required_changes.length) return false;
  return true;
}
// بررسی اجازه در لایه فرایند سمت Muse (نه قفل فنی سطح‌ابزار؛ رجوع به gate.mjs و اسناد).
export function isProductionAllowed(httpStatus, review, requestId) {
  return httpStatus === 200 && validateReview(review, requestId) && review.status === "approved";
}

// ۶) مقایسه توکن زمان‌ثابت
export function tokenOk(given, expected) {
  if (!expected || expected.length < 32 || typeof given !== "string") return false;
  const a = new TextEncoder().encode(given), b = new TextEncoder().encode(`Bearer ${expected}`);
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function fail(status, error) {
  return new Response(JSON.stringify({ status: "error", error }), {
    status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
// خواندن سقف‌دار بدنه: chunkبه‌chunk؛ عبور از سقف = لغو جریان و توقف فوری خواندن.
export async function readBodyCapped(request, maxBytes) {
  if (!request.body) return { raw: "" };
  const reader = request.body.getReader();
  const chunks = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) { try { await reader.cancel(); } catch {} return { tooLarge: true }; }
    chunks.push(value);
  }
  const merged = new Uint8Array(total); let off = 0;
  for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
  return { raw: new TextDecoder().decode(merged) };
}
async function fetchTimeout(url, opts) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), LIMITS.timeoutMs);
  try { return await fetch(url, { ...opts, signal: c.signal }); } finally { clearTimeout(t); }
}
// ۵) rate limit + dedup درون‌حافظه‌ای هر isolate (محدودیت مستند؛ لایه اصلی Cloudflare Rate Limiting است)
const rate = new Map(), seen = new Map();
export function _resetState() { rate.clear(); seen.clear(); }
function rateLimited(key, now) {
  const arr = (rate.get(key) || []).filter((t) => now - t < LIMITS.rateWindowMs);
  arr.push(now); rate.set(key, arr); return arr.length > LIMITS.rateMax;
}

export default {
  async fetch(request, env) {
    try {
      if (request.method !== "POST") return fail(405, "method_not_allowed");
      if (!tokenOk(request.headers.get("authorization") || "", env.GATEWAY_TOKEN))
        return fail(401, "unauthorized");
      // ۲) تثبیت شاخه و نسخه؛ بدون آن‌ها fail-closed
      if (!env.GITHUB_REPO || !env.GITHUB_BRANCH || !/^[0-9a-f]{40}$/.test(env.GITHUB_COMMIT_SHA || "") || !env.OPENAI_MODEL)
        return fail(500, "gateway_not_configured");
      if (rateLimited("gateway", Date.now())) return fail(429, "rate_limited");
      // ۵) سقف اندازه هنگام خواندن بدنه (streaming cap): به محض عبور از سقف،
      // خواندن متوقف و جریان لغو می‌شود؛ بدنه هرگز کامل در حافظه خوانده نمی‌شود.
      const declared = Number(request.headers.get("content-length") || 0);
      if (declared > LIMITS.maxBodyBytes) return fail(413, "request_too_large");
      const capped = await readBodyCapped(request, LIMITS.maxBodyBytes);
      if (capped.tooLarge) return fail(413, "request_too_large");
      const raw = capped.raw;
      let body; try { body = JSON.parse(raw); } catch { return fail(400, "invalid_json"); }
      if (validateSchema(REQUEST_SCHEMA, body).length) return fail(400, "request_schema_violation");
      // ۵) جلوگیری از درخواست تکراری (هزینه دوباره)
      const now = Date.now();
      for (const [k, t] of seen) if (now - t > LIMITS.dedupTtlMs) seen.delete(k);
      if (seen.has(body.request_id)) return fail(409, "duplicate_request");
      seen.set(body.request_id, now);
      // ۱) Allowlist پیش از هر خواندن
      const refs = body.reference_files || [];
      if (refs.some((p) => !isAllowedPath(p))) return fail(403, "reference_not_allowed");
      const referenceTexts = {};
      for (const path of refs) {
        let res;
        try {
          res = await fetchTimeout(
            `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${env.GITHUB_COMMIT_SHA}`,
            { method: "GET", headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: "application/vnd.github.raw+json", "user-agent": "claude-openai-gateway" } });
        } catch { return fail(502, "github_unreachable"); }
        if (!res.ok) return fail(502, "github_read_failed");
        referenceTexts[path] = await res.text();
      }
      let openaiRes;
      try {
        openaiRes = await fetchTimeout("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { authorization: `Bearer ${env.OPENAI_API_KEY}`, "content-type": "application/json" },
          body: JSON.stringify({ model: env.OPENAI_MODEL,
            input: [
              { role: "system", content: "تو همکار بررسی مستقل هستی. فقط JSON طبق قرارداد برگردان: request_id, status (approved|needs_changes|rejected), issues[], required_changes[], acceptance_criteria[]. approved فقط وقتی هیچ ایراد و اصلاحی نیست. هیچ پیشنهاد تو مجوز تغییر خواسته کاربر نیست." },
              { role: "user", content: JSON.stringify({ request: body, references: referenceTexts, github_branch: env.GITHUB_BRANCH, github_commit: env.GITHUB_COMMIT_SHA }) },
            ], text: { format: { type: "json_object" } } }),
        });
      } catch { return fail(502, "openai_unreachable"); }
      if (!openaiRes.ok) return fail(502, "openai_error"); // شامل Hard Spend Limit؛ بدون افشای بدنه خطا
      let review;
      try {
        const data = await openaiRes.json();
        const text = data.output_text ?? data.output?.flatMap((o) => o.content || []).find((c) => c.type === "output_text")?.text;
        review = JSON.parse(text);
      } catch { return fail(502, "invalid_openai_response"); }
      if (!validateReview(review, body.request_id)) return fail(502, "review_contract_violation");
      return new Response(JSON.stringify(review), { status: 200,
        headers: { "content-type": "application/json", "cache-control": "no-store" } });
    } catch { return fail(500, "gateway_error"); } // ۶) خطای عمومی، بدون نشت جزئیات/راز
  },
};
