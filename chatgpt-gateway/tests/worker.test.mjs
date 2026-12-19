// تست خودکار درگاه — اجرای واقعی با mock fetch، بدون هیچ کلید/هزینه/شبکه.
// هر تست ثابت می‌کند در حالت نامعتبر «تولید هزینه‌بر» آغاز نمی‌شود:
// productionStarted فقط وقتی true است که isProductionAllowed اجازه دهد.
import worker, { isProductionAllowed, _resetState } from "../worker.js";

const ENV = { GATEWAY_TOKEN: "t".repeat(40), OPENAI_API_KEY: "test-only", GITHUB_TOKEN: "test-only",
  GITHUB_REPO: "yekrooz-dar-gozashteh/yekrooz-dar-gozashteh.github.io",
  GITHUB_BRANCH: "chatgpt-gateway-review", GITHUB_COMMIT_SHA: "a".repeat(40), OPENAI_MODEL: "test-model" };
let seq = 0;
const body = (over = {}) => ({ request_id: `req-${++seq}-abcdefgh`, task_type: "image",
  user_request: "درخواست", execution_plan: "برنامه", reference_files: ["chatgpt-gateway/contract.json"],
  constraints: { technical: "16:9", credit_budget: "یک تولید" }, acceptance_criteria: ["معیار"], ...over });
const review = (b, over = {}) => ({ request_id: b.request_id, status: "approved", issues: [],
  required_changes: [], acceptance_criteria: ["معیار"], ...over });

function mockFetch({ github = "ok", openai = "ok", reviewObj = null } = {}) {
  globalThis.fetch = async (url) => {
    if (String(url).includes("api.github.com")) {
      if (github === "down") throw new Error("network down");
      return new Response("standard text", { status: 200 });
    }
    if (openai === "down") throw new Error("network down");
    if (openai === "badjson")
      return Response.json({ output_text: "not-json{{{" });
    return Response.json({ output_text: JSON.stringify(reviewObj) });
  };
}
async function run(b, { token = ENV.GATEWAY_TOKEN } = {}) {
  const req = new Request("https://gateway.example/review", { method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(b) });
  const res = await worker.fetch(req, ENV);
  let json = null; try { json = await res.clone().json(); } catch {}
  const productionStarted = isProductionAllowed(res.status, json, b.request_id);
  return { status: res.status, json, productionStarted };
}
const results = [];
async function test(name, fn) {
  _resetState();
  try { await fn(); results.push([name, "PASS"]); }
  catch (e) { results.push([name, "FAIL: " + e.message]); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

await test("توکن نامعتبر → 401، تولید آغاز نمی‌شود", async () => {
  mockFetch(); const r = await run(body(), { token: "wrong".repeat(10) });
  assert(r.status === 401 && !r.productionStarted, JSON.stringify(r)); });
await test("درخواست ناقص → 400، تولید آغاز نمی‌شود", async () => {
  mockFetch(); const b = body(); delete b.execution_plan; const r = await run(b);
  assert(r.status === 400 && !r.productionStarted, JSON.stringify(r)); });
await test("فایل مرجع غیرمجاز → 403، تولید آغاز نمی‌شود", async () => {
  mockFetch(); const r = await run(body({ reference_files: ["secrets/keys.txt"] }));
  assert(r.status === 403 && !r.productionStarted, JSON.stringify(r)); });
await test("قطع ارتباط GitHub → 502، تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ github: "down" }); const r = await run(b);
  assert(r.status === 502 && !r.productionStarted, JSON.stringify(r)); });
await test("قطع ارتباط OpenAI → 502، تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ openai: "down" }); const r = await run(b);
  assert(r.status === 502 && !r.productionStarted, JSON.stringify(r)); });
await test("پاسخ JSON نامعتبر → 502، تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ openai: "badjson" }); const r = await run(b);
  assert(r.status === 502 && !r.productionStarted, JSON.stringify(r)); });
await test("needs_changes → تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ reviewObj: review(b, { status: "needs_changes", issues: ["ایراد"], required_changes: ["اصلاح"] }) });
  const r = await run(b); assert(r.status === 200 && !r.productionStarted, JSON.stringify(r)); });
await test("rejected → تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ reviewObj: review(b, { status: "rejected", issues: ["رد"] }) });
  const r = await run(b); assert(r.status === 200 && !r.productionStarted, JSON.stringify(r)); });
await test("approved همراه ایراد → 502، تولید آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ reviewObj: review(b, { issues: ["ایراد"] }) });
  const r = await run(b); assert(r.status === 502 && !r.productionStarted, JSON.stringify(r)); });
await test("approved معتبر → فقط این حالت اجازه تولید می‌دهد", async () => {
  const b = body(); mockFetch({ reviewObj: review(b) });
  const r = await run(b); assert(r.status === 200 && r.productionStarted, JSON.stringify(r)); });
await test("درخواست تکراری → 409، تولید دوم آغاز نمی‌شود", async () => {
  const b = body(); mockFetch({ reviewObj: review(b) });
  await run(b); const r = await run(b);
  assert(r.status === 409 && !r.productionStarted, JSON.stringify(r)); });
await test("درخواست بیش‌ازحد بزرگ → 413، تولید آغاز نمی‌شود", async () => {
  mockFetch(); const r = await run(body({ user_request: "x".repeat(70000) }));
  assert(r.status === 413 && !r.productionStarted, JSON.stringify(r)); });

for (const [n, s] of results) console.log(`${s.startsWith("PASS") ? "✓" : "✗"} ${n} — ${s}`);
const failed = results.filter(([, s]) => !s.startsWith("PASS"));
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
