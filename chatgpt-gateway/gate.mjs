// دروازه اجرایی لایه فرایند Muse ↔ درگاه بررسی — مسیر واقعی اجرای تولیدهای اسکریپتی.
//
// محدودیت صریح و مهم: Muse هیچ قفل فنی سطح‌ابزار (pre-tool hook) قابل‌پیکربندی ندارد
// که فراخوانی ابزارهای بومی تولید (تصویر/ویدئو/صدا/مرورگر/اجرا) را مشروط به پاسخ این
// درگاه کند. بنابراین این فایل «جلوگیری قطعی» از همه مسیرهای تولید نیست و چنین ادعایی
// نمی‌شود. آنچه واقعاً اجرا می‌شود: هر تولیدی که از این دروازه عبور کند (مسیرهای
// shell/اسکریپتی: تدوین، رندر، تبدیل، فراخوانی CLI تولید و مانند آن) بدون پاسخ معتبر
// approved اصلاً spawn نمی‌شود. برای ابزارهای بومی Muse، دروازه دستوری/فرایندی است
// (Skill) و رعایتش به رفتار مدل وابسته است، نه قفل فنی.
//
// استفاده CLI:
//   GATEWAY_TOKEN=... node gate.mjs --gateway-url https://.../review \
//     --request-file request.json -- <فرمان تولید...>
// خروجی: 0 = approved و فرمان اجرا شد؛ 3 = تأیید معتبر نبود و فرمان هرگز اجرا نشد.
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { isProductionAllowed } from "./worker.js";

// مسیر درون‌فرایندی: fetchReview پاسخ درگاه را می‌آورد؛ produce فقط با approved صدا زده می‌شود.
export async function runGatedProduction({ fetchReview, requestId, produce }) {
  let httpStatus = 0, review = null;
  try { ({ httpStatus, review } = await fetchReview()); }
  catch { return { started: false, reason: "gateway_unreachable" }; }
  if (!isProductionAllowed(httpStatus, review, requestId))
    return { started: false, reason: "not_approved", httpStatus, review };
  return { started: true, result: await produce() };
}

async function main(argv) {
  const sep = argv.indexOf("--");
  const opts = {}; const cmd = sep >= 0 ? argv.slice(sep + 1) : [];
  for (let i = 0; i < (sep >= 0 ? sep : argv.length); i += 2) opts[argv[i]] = argv[i + 1];
  const url = opts["--gateway-url"], reqFile = opts["--request-file"];
  if (!url || !reqFile || !cmd.length || !process.env.GATEWAY_TOKEN) {
    console.error("gate: missing --gateway-url/--request-file/command/GATEWAY_TOKEN; production not started");
    process.exit(3);
  }
  let request;
  try { request = JSON.parse(await readFile(reqFile, "utf8")); }
  catch { console.error("gate: unreadable request file; production not started"); process.exit(3); }
  const outcome = await runGatedProduction({
    requestId: request.request_id,
    fetchReview: async () => {
      const res = await fetch(url, { method: "POST",
        headers: { authorization: `Bearer ${process.env.GATEWAY_TOKEN}`, "content-type": "application/json" },
        body: JSON.stringify(request), signal: AbortSignal.timeout(20000) });
      let review = null; try { review = await res.json(); } catch {}
      return { httpStatus: res.status, review };
    },
    produce: () => new Promise((resolve) => {
      const child = spawn(cmd[0], cmd.slice(1), { stdio: "inherit" });
      child.on("error", () => resolve(127));
      child.on("close", (code) => resolve(code ?? 1));
    }),
  });
  if (!outcome.started) {
    console.error(`gate: ${outcome.reason}; production command was NOT executed`);
    process.exit(3);
  }
  process.exit(outcome.result);
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2));
