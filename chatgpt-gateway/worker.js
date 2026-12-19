// درگاه Muse ↔ OpenAI — Cloudflare Worker
// وضعیت: فقط کد آماده‌سازی. مستقر نشده، هیچ کلیدی در آن نیست.
//
// Secretهای لازم (فقط در Secretهای Worker، هرگز در کد یا مخزن):
//   GATEWAY_TOKEN  — توکن احراز هویت مستقل Muse ↔ Worker
//   OPENAI_API_KEY — کلید اختصاصی OpenAI با Hard Spend Limit ماهانه و هشدار مصرف
//   GITHUB_TOKEN   — توکن فقط‌خواندنی GitHub (فقط خواندن فایل‌های استاندارد/حافظه/نمونه‌ها)
// متغیرهای غیرمحرمانه:
//   GITHUB_REPO    — "owner/repo"
//   OPENAI_MODEL   — مدل بررسی
//
// اصل Fail-Closed: هر خطا، پاسخ نامعتبر یا رد برنامه = توقف.
// هیچ مسیر جایگزینی برای دورزدن تأیید وجود ندارد.

const VALID_STATUSES = ["approved", "needs_changes", "rejected"];

function fail(status, error) {
  // پاسخ خطا همیشه یعنی توقف سمت Muse؛ هرگز approved جعلی برنمی‌گردد.
  return new Response(JSON.stringify({ status: "error", error }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function readGithubFile(env, path) {
  // فقط خواندن؛ هیچ متد نوشتنی در این Worker وجود ندارد.
  const res = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${encodeURIComponent(path)}`,
    {
      method: "GET",
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: "application/vnd.github.raw+json",
        "user-agent": "claude-openai-gateway",
      },
    }
  );
  if (!res.ok) throw new Error(`github_read_failed:${path}:${res.status}`);
  return res.text();
}

function validateReview(obj, requestId) {
  if (!obj || typeof obj !== "object") return false;
  if (obj.request_id !== requestId) return false;
  if (!VALID_STATUSES.includes(obj.status)) return false;
  for (const key of ["issues", "required_changes", "acceptance_criteria"]) {
    if (!Array.isArray(obj[key])) return false;
    if (!obj[key].every((v) => typeof v === "string")) return false;
  }
  return true;
}

export default {
  async fetch(request, env) {
    // ۱) فقط POST
    if (request.method !== "POST") return fail(405, "method_not_allowed");

    // ۲) احراز هویت مستقل Muse ↔ Worker
    const auth = request.headers.get("authorization") || "";
    if (!env.GATEWAY_TOKEN || auth !== `Bearer ${env.GATEWAY_TOKEN}`) {
      return fail(401, "unauthorized");
    }

    // ۳) خواندن و اعتبارسنجی درخواست طبق contract.json
    let body;
    try {
      body = await request.json();
    } catch {
      return fail(400, "invalid_json");
    }
    const required = [
      "request_id", "task_type", "user_request",
      "execution_plan", "constraints", "acceptance_criteria",
    ];
    for (const key of required) {
      if (body[key] === undefined || body[key] === null || body[key] === "") {
        return fail(400, `missing_field:${key}`);
      }
    }

    // ۴) خواندن فقط‌خواندنی استانداردها/حافظه/نمونه‌های تأییدشده از GitHub
    const referenceTexts = {};
    try {
      for (const path of body.reference_files || []) {
        referenceTexts[path] = await readGithubFile(env, path);
      }
    } catch (e) {
      return fail(502, String(e.message || e));
    }

    // ۵) فراخوانی OpenAI Responses API — کلید فقط از Secretهای Worker
    let openaiRes;
    try {
      openaiRes = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.OPENAI_API_KEY}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL,
          input: [
            {
              role: "system",
              content:
                "تو همکار بررسی مستقل هستی. برنامه اجرایی را نسبت به درخواست کاربر، " +
                "استانداردهای تأییدشده و نمونه‌های مرجع بررسی کن. فقط JSON طبق قرارداد برگردان: " +
                "request_id, status (approved|needs_changes|rejected), issues[], " +
                "required_changes[], acceptance_criteria[]. هیچ پیشنهاد تو مجوز تغییر " +
                "خواسته کاربر نیست؛ اصلاح فقط محدود به ایراد مشخص باشد.",
            },
            {
              role: "user",
              content: JSON.stringify({ request: body, references: referenceTexts }),
            },
          ],
          text: { format: { type: "json_object" } },
        }),
      });
    } catch (e) {
      return fail(502, `openai_unreachable:${e.message || e}`);
    }
    if (!openaiRes.ok) {
      // شامل رسیدن به Hard Spend Limit — توقف، بدون مسیر جایگزین.
      return fail(502, `openai_error:${openaiRes.status}`);
    }

    // ۶) استخراج و اعتبارسنجی پاسخ ساختاریافته
    let review;
    try {
      const data = await openaiRes.json();
      const text =
        data.output_text ??
        data.output?.flatMap((o) => o.content || [])
          .find((c) => c.type === "output_text")?.text;
      review = JSON.parse(text);
    } catch {
      return fail(502, "invalid_openai_response");
    }
    if (!validateReview(review, body.request_id)) {
      return fail(502, "review_contract_violation");
    }

    // ۷) برگرداندن نتیجه؛ فقط approved در سمت Muse اجازه ادامه می‌دهد.
    return new Response(JSON.stringify(review), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  },
};
