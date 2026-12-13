/* یه روز در گذشته — 3D museum app/UI (contract section B).
   Scene geometry comes from ./museum3d-scene.js buildMuseum(THREE, opts).
   Real data only: window.MUSEUM_DATA (assets/data.js). Unknown fields omitted. */
import * as THREE from "three";
import { buildMuseum } from "./museum3d-scene.js";

/*PURE-BEGIN — dependency-free logic, unit-tested in node by extraction */
const PURE = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Circle (player, radius r) vs AABB colliders + world bounds. Iterative push-out.
  function resolveCollision(pos, r, colliders, bounds) {
    let { x, z } = pos;
    for (let iter = 0; iter < 3; iter++) {
      for (const c of colliders || []) {
        const cx = clamp(x, c.minX, c.maxX), cz = clamp(z, c.minZ, c.maxZ);
        let dx = x - cx, dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        if (d2 > 1e-9) { const d = Math.sqrt(d2); x = cx + (dx / d) * r; z = cz + (dz / d) * r; }
        else { // center inside box: push out along smallest penetration
          const pl = x - c.minX, pr = c.maxX - x, pn = z - c.minZ, pf = c.maxZ - z;
          const m = Math.min(pl, pr, pn, pf);
          if (m === pl) x = c.minX - r; else if (m === pr) x = c.maxX + r;
          else if (m === pn) z = c.minZ - r; else z = c.maxZ + r;
        }
      }
    }
    if (bounds) {
      const minX = bounds.minX ?? bounds.x?.[0] ?? -Infinity, maxX = bounds.maxX ?? bounds.x?.[1] ?? Infinity;
      const minZ = bounds.minZ ?? bounds.z?.[0] ?? -Infinity, maxZ = bounds.maxZ ?? bounds.z?.[1] ?? Infinity;
      x = clamp(x, minX + r, maxX - r); z = clamp(z, minZ + r, maxZ - r);
    }
    return { x, z };
  }
  const TOUR_ORDER = ["entrance", "lobby", "prehistory", "ancient", "classical", "medieval", "modern", "contemporary", "library", "gallery"];
  const HALL_ALIASES = { paleolithic: ["prehistory"], neolithic: ["prehistory"], bronze: ["ancient", "prehistory"],
    prehistory: ["prehistory"], ancient: ["ancient"], classical: ["classical"], medieval: ["medieval"],
    modern: ["modern"], contemporary: ["contemporary"], library: ["library"], gallery: ["gallery"],
    lobby: ["lobby"], entrance: ["entrance"], archive: ["library"] };
  function tourRoute(halls) {
    const ids = new Set((halls || []).map(h => h.id));
    const route = TOUR_ORDER.filter(id => ids.has(id));
    for (const h of halls || []) if (!route.includes(h.id)) route.push(h.id);
    return route;
  }
  function resolveHallId(want, halls) {
    if (!want) return null;
    const ids = new Set((halls || []).map(h => h.id));
    if (ids.has(want)) return want;
    for (const c of HALL_ALIASES[want] || []) if (ids.has(c)) return c;
    return null;
  }
  // Tour state machine: idle -> moving -> dwelling -> moving ... -> done; pause freezes.
  function tourStep(state, event) {
    const s = { ...state };
    if (event === "start") { s.index = 0; s.phase = "moving"; s.paused = false; }
    else if (event === "arrive") { if (s.phase === "moving") s.phase = "dwelling"; }
    else if (event === "next") {
      if (s.index >= s.total - 1) { s.phase = "done"; s.paused = false; }
      else { s.index += 1; s.phase = "moving"; s.paused = false; }
    }
    else if (event === "pause") { if (s.phase === "moving" || s.phase === "dwelling") s.paused = true; }
    else if (event === "resume") { s.paused = false; if (s.phase === "idle" || s.phase === "done") { s.phase = "moving"; } }
    else if (event === "exit") { s.phase = "idle"; s.paused = false; }
    s.progress = s.total ? Math.round(((s.phase === "done" ? s.total : s.index + (s.phase === "dwelling" ? 1 : 0)) / s.total) * 100) : 0;
    return s;
  }
  function nearestInteractable(pos, list, maxDist) {
    let best = null, bestD = Infinity;
    for (const it of list || []) {
      const p = it.position || it.pos || it; if (!p) continue;
      const d = Math.hypot(pos.x - p.x, pos.z - p.z);
      const lim = Math.max(it.radius || 0, maxDist || 0);
      if (d <= lim && d < bestD) { best = it; bestD = d; }
    }
    return best ? { item: best, dist: bestD } : null;
  }
  // Center-ray vs interactable spheres (no mesh dependency): returns closest hit.
  function raycastInteractables(origin, dir, list, maxDist = 6) {
    let best = null, bestT = Infinity;
    for (const it of list || []) {
      const p = it.position || it.pos || it; if (!p) continue;
      const ox = p.x - origin.x, oy = (p.y ?? 1.4) - origin.y, oz = p.z - origin.z;
      const t = ox * dir.x + oy * dir.y + oz * dir.z;
      if (t < 0.2 || t > maxDist || t >= bestT) continue;
      const px = ox - dir.x * t, py = oy - dir.y * t, pz = oz - dir.z * t;
      const rr = Math.max(0.9, (it.radius || 2) * 0.55);
      if (px * px + py * py + pz * pz <= rr * rr) { best = it; bestT = t; }
    }
    return best ? { item: best, dist: bestT } : null;
  }
  function detectQuality(env) {
    if (env.mobile && (env.cores || 4) <= 4) return "economy";
    if (env.mobile) return "medium";
    if ((env.cores || 8) <= 4 || (env.dpr || 1) > 2.5) return "medium";
    return "high";
  }
  return { clamp, resolveCollision, tourRoute, resolveHallId, tourStep, nearestInteractable, raycastInteractables, detectQuality, TOUR_ORDER };
})();
/*PURE-END*/

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DATA = window.MUSEUM_DATA || { reports: [], eras: [] };
const url = p => (window.MuseumUrl ? window.MuseumUrl(p) : "../" + p);
const SAVE_KEY = "yekrooz-museum3d-v1";
const isTouch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

const I18N = {
  fa: { home: "خانه", tour: "بازدید هدایت‌شده", map: "نقشه", help: "راهنما", brand: "یه روز در گذشته", brandSub: "موزه‌ی سه‌بعدی تاریخ بشر",
    loading: "موزه‌ی سه‌بعدی", loadText: "در حال آماده‌سازی تالارها، ویترین‌ها و نورپردازی موزه…",
    steps: ["ساختن تالارها…", "چیدن ویترین‌ها…", "نورپردازی…", "آماده است"],
    clickLook: "برای نگاه‌کردن با موس، روی صحنه کلیک کنید · حرکت: WASD یا جهت‌ها · بررسی: E یا کلیک · نقشه: M · راهنما: H",
    tapLook: "با جوی‌استیک حرکت کنید، با کشیدن انگشت نگاه کنید، روی زمین بزنید تا به آنجا بروید.",
    examine: "بررسی", open: "باز کردن", goTo: "رفتن به", readReport: "خواندن گزارش پژوهشی", zoom: "بزرگ‌نمایی تصویر 🔍", unzoom: "کوچک‌نمایی تصویر",
    backHall: "بازگشت به تالار", reportFa: "", era: "دوره", episode: "قسمت", season: "فصل", date: "بازه‌ی زمانی", hall: "تالار",
    tourTitle: "بازدید هدایت‌شده", pause: "⏸ توقف", resume: "▶ ادامه", next: "تالار بعد ⏭", exit: "خروج ✕", finish: "پایان تور ✓",
    nextIs: "بعدی:", tourDone: "تور تمام شد؛ بازدید آزاد ادامه دارد. هر تالار را از نقشه هم می‌توانید انتخاب کنید.",
    tourResumed: "تور از همان‌جا ادامه پیدا کرد.", saved: "جای شما ذخیره شد.", cleared: "داده‌ی ذخیره‌شده پاک شد.",
    mapTitle: "نقشه‌ی موزه", mapSub: "روی هر تالار بزنید تا مستقیم به آنجا بروید. نقطه‌ی روشن، جای شماست؛ خط طلایی مسیر بازدید هدایت‌شده است.",
    toLobby: "بازگشت به تالار مرکزی", youAreHere: "شما اینجایید", floor: "طبقه",
    helpTitle: "راهنمای بازدید", helpSub: "بازدید آزاد همیشه ممکن است؛ هیچ محتوایی پشت تور قفل نیست. جای شما، تور، زبان و کیفیت روی همین دستگاه ذخیره می‌شود.",
    startTour: "شروع بازدید هدایت‌شده", clearSave: "پاک‌کردن داده‌ی بازدید ذخیره‌شده",
    quality: { auto: "⚙ کیفیت: خودکار", high: "کیفیت بالا", medium: "کیفیت متوسط", economy: "کیفیت اقتصادی" },
    qualitySet: q => "کیفیت گرافیک: " + ({ high: "بالا", medium: "متوسط", economy: "اقتصادی" }[q] || q),
    viewed: n => n + " نمایشگاه دیده شده", portal: "آسانسور / ورودی", sign: "تابلوی راهنما",
    helpRows: [["حرکت", "<span class='kbd'>W</span><span class='kbd'>A</span><span class='kbd'>S</span><span class='kbd'>D</span> یا جهت‌ها (Shift = سریع‌تر)"],
      ["نگاه", "کلیک روی صحنه، بعد حرکت موس (Esc = رها کردن موس)"],
      ["بررسی ویترین", "<span class='kbd'>E</span> یا کلیک، وقتی نزدیکید"],
      ["نقشه و سفر سریع", "<span class='kbd'>M</span>"], ["راهنما", "<span class='kbd'>H</span>"],
      ["تور هدایت‌شده", "<span class='kbd'>T</span> شروع/ادامه · دکمه‌های پایین صفحه: توقف، تالار بعد، خروج"],
      ["موبایل", "جوی‌استیک + کشیدن برای نگاه + دکمه‌ی «بررسی» + زدن روی زمین برای رفتن به آن نقطه"],
      ["زبان و کیفیت", "از نوار بالا؛ انتخاب شما ذخیره می‌شود"],
      ["نمایش‌های نوری", "هولوگرام‌ها و نقش‌مایه‌های روی دیوار، نمایش نوری موزه‌اند؛ اثر تاریخی واقعی نیستند."]] },
  en: { home: "Home", tour: "Guided tour", map: "Map", help: "Help", brand: "A Day in the Past", brandSub: "3D Museum of Human History",
    loading: "3D Museum", loadText: "Preparing the halls, vitrines and museum lighting…",
    steps: ["Building halls…", "Placing vitrines…", "Lighting…", "Ready"],
    clickLook: "Click the scene to look with the mouse · Move: WASD or arrows · Examine: E or click · Map: M · Help: H",
    tapLook: "Move with the joystick, drag to look, tap the floor to walk there.",
    examine: "Examine", open: "Open", goTo: "Go to", readReport: "Read the research report (Persian)", zoom: "Zoom image 🔍", unzoom: "Unzoom image",
    backHall: "Back to hall", reportFa: "Report titles and bodies are in Persian.", era: "Era", episode: "Episode", season: "Season", date: "Time range", hall: "Hall",
    tourTitle: "Guided tour", pause: "⏸ Pause", resume: "▶ Resume", next: "Next hall ⏭", exit: "Exit ✕", finish: "Finish tour ✓",
    nextIs: "Next:", tourDone: "Tour complete — free visit continues. Pick any hall from the map too.",
    tourResumed: "Tour resumed where you left it.", saved: "Your place was saved.", cleared: "Saved visit data cleared.",
    mapTitle: "Museum map", mapSub: "Tap any hall to travel straight there. The bright dot is you; the gold line is the guided-tour route.",
    toLobby: "Back to the central lobby", youAreHere: "You are here", floor: "Floor",
    helpTitle: "Visitor guide", helpSub: "Free visit is always available; nothing is locked behind the tour. Your place, tour, language and quality are saved on this device.",
    startTour: "Start guided tour", clearSave: "Clear saved visit data",
    quality: { auto: "⚙ Quality: Auto", high: "High quality", medium: "Medium quality", economy: "Economy quality" },
    qualitySet: q => "Graphics quality: " + q,
    viewed: n => n + " exhibits viewed", portal: "Lift / entrance", sign: "Information sign",
    helpRows: [["Move", "<span class='kbd'>W</span><span class='kbd'>A</span><span class='kbd'>S</span><span class='kbd'>D</span> or arrows (Shift = faster)"],
      ["Look", "Click the scene, then move the mouse (Esc releases the mouse)"],
      ["Examine a vitrine", "<span class='kbd'>E</span> or click when close"],
      ["Map & fast travel", "<span class='kbd'>M</span>"], ["Help", "<span class='kbd'>H</span>"],
      ["Guided tour", "<span class='kbd'>T</span> start/resume · on-screen buttons: pause, next hall, exit"],
      ["Mobile", "Joystick + drag to look + Examine button + tap the floor to walk there"],
      ["Language & quality", "Top bar; your choice is saved"],
      ["Light displays", "Holograms and wall motifs are museum light projections, not real artifacts."]] }
};

let save = {};
try { save = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") || {}; } catch (e) { save = {}; }
let lang = params.get("lang") === "en" ? "en" : params.get("lang") === "fa" ? "fa" : (save.lang === "en" ? "en" : "fa");
let qualityPref = ["auto", "high", "medium", "economy"].includes(save.quality) ? save.quality : "auto";
const viewed = new Set(Array.isArray(save.viewed) ? save.viewed : []);
const t = () => I18N[lang];

function persist(extra) {
  save = { ...save, lang, quality: qualityPref, viewed: [...viewed], ...(extra || {}) };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ }
}

/* ---------------- boot ---------------- */
let renderer, scene, camera, museum, clock;
let halls = [], hallById = {}, colliders = [], interactables = [], bounds = null;
const player = { x: 0, z: 38, yaw: 0, pitch: 0, vx: 0, vz: 0 };
const EYE = 1.7, RADIUS = 0.45;
let currentHall = null, keys = {}, joyVec = { x: 0, y: 0 }, tapTarget = null;
let tour = { index: 0, phase: "idle", paused: false, total: 0, route: [], dwell: 0, movingTo: null };
let modalOpen = false, overlayOpen = null, toastTimer = 0, fadeEl = null, transitioning = false, camEase = 0, booted = false, fpsAcc = 0, fpsN = 0, fpsTime = 0, autoDowngraded = false;

function setLoad(pct, step) { $("loadBar").style.width = pct + "%"; if (step != null) $("loadStep").textContent = t().steps[step] || ""; }
function toast(msg, ms = 3200) {
  const el = $("toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add("hidden"), ms);
}

async function boot() {
  applyLang();
  setLoad(12, 0);
  let gl;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    gl = renderer.getContext(); if (!gl) throw new Error("no webgl context");
  } catch (e) { window.__museumFallback("WebGL unavailable"); return; }
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ("outputColorSpace" in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  $("scene").appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e16);
  scene.fog = new THREE.Fog(0x0b0e16, 55, 140);
  // Multi-colour environment reflections (glass/brass/chrome) from a tiny
  // procedural room: warm ceiling, teal / lapis / violet / ruby side glows.
  try {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x14100c);
    const glowBox = (color, x, y, z, w, h) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 1, 0); env.add(m);
    };
    glowBox(0xffe0b0, 0, 9, 0, 14, 14);
    glowBox(0x2eb8a8, -9, 3, 0, 10, 6); glowBox(0x2e6fd8, 9, 3, -4, 10, 6);
    glowBox(0x7a5cff, 4, 3, 9, 10, 6); glowBox(0xc22444, -5, 2.4, -9, 8, 5);
    glowBox(0x3fae6a, 0, 2, -10, 8, 5);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.06).texture;
    pmrem.dispose();
  } catch (e) { /* reflections are an enhancement, never a blocker */ }
  camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.08, 300);

  setLoad(34, 1);
  try {
    museum = buildMuseum(THREE, { data: DATA, lang, baseUrl: "../", quality: effectiveQuality(), reducedMotion: REDUCED });
  } catch (e) { console.error(e); window.__museumFallback("scene build failed"); return; }
  if (museum && museum.group) scene.add(museum.group);
  colliders = (museum && museum.colliders) || [];
  interactables = (museum && museum.interactables) || [];
  halls = (museum && museum.halls) || [];
  bounds = (museum && museum.bounds) || null;
  halls.forEach(h => hallById[h.id] = h);
  tour.route = PURE.tourRoute(halls); tour.total = tour.route.length;

  setLoad(68, 2);
  applyQuality(false);
  placeInitial();
  buildMap(); bindUI(); applyLang();
  clock = new THREE.Clock();
  renderer.setAnimationLoop(tick);
  setLoad(100, 3);
  window.__museumReady = true; booted = true; ensureFade();
  setTimeout(() => { $("loading").classList.add("hidden"); $("hud").classList.remove("hidden"); showEnterHint(); }, 350);
  if (params.get("tour") === "1") setTimeout(() => startTour(true), 600);
  else if (save.tour && save.tour.index > 0 && save.tour.phase !== "done") toast(t().tourResumed + " — " + t().tour, 4500);
}

function effectiveQuality() {
  if (qualityPref !== "auto") return qualityPref;
  return PURE.detectQuality({ mobile: isTouch, cores: navigator.hardwareConcurrency || 4, dpr: devicePixelRatio || 1 });
}
function applyQuality(announce = true) {
  const q = effectiveQuality();
  const dprCap = q === "high" ? 2 : q === "medium" ? 1.5 : 1;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    renderer.shadowMap.enabled = q !== "economy";
    scene && scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }
  if (renderer) renderer.toneMappingExposure = q === "high" ? 1.16 : q === "medium" ? 1.12 : 1.08;
  try { museum && museum.setQuality && museum.setQuality(q); } catch (e) { /* scene optional */ }
  $("qualitySel").value = qualityPref;
  if (announce) toast(t().qualitySet(q));
}

function spawnOf(hall) {
  if (!hall) return { x: 0, z: 38, yaw: 0 };
  const s = hall.spawn || hall.center || { x: 0, z: 0 };
  return { x: s.x, z: s.z, yaw: s.yaw ?? hall.yaw ?? 0 };
}
function teleport(x, z, yaw) {
  const p = PURE.resolveCollision({ x, z }, RADIUS, colliders, bounds);
  player.x = p.x; player.z = p.z; player.vx = player.vz = 0; tapTarget = null;
  if (yaw != null) { player.yaw = yaw; player.pitch = 0; }
  updateHallBadge(true); persistPos();
}
function ensureFade() {
  if (fadeEl) return fadeEl;
  fadeEl = document.createElement("div"); fadeEl.id = "hallFade"; fadeEl.setAttribute("aria-hidden", "true");
  document.body.appendChild(fadeEl); return fadeEl;
}
function goHall(id) {
  const h = hallById[id]; if (!h) return false;
  const s = spawnOf(h);
  if (REDUCED || transitioning || !booted) { teleport(s.x, s.z, s.yaw); return true; }
  // Cinematic fast-travel: fade through the destination hall's colour,
  // teleport at the darkest point, ease the camera back in.
  transitioning = true;
  const el = ensureFade();
  el.style.background = "radial-gradient(ellipse at 50% 45%, " + (h.accent || "#d9b66d") + "55, rgba(5,6,12,.97) 72%)";
  el.classList.add("on");
  setTimeout(() => {
    teleport(s.x, s.z, s.yaw);
    camEase = 1;
    el.classList.remove("on");
    setTimeout(() => { transitioning = false; }, 260);
  }, 190);
  return true;
}

function placeInitial() {
  const want = PURE.resolveHallId(params.get("hall"), halls);
  if (want) { goHall(want); return; }
  if (params.get("tour") === "1") { const s = spawnOf(hallById[tour.route[0]]); teleport(s.x, s.z, s.yaw); return; }
  if (save.pos && isFinite(save.pos.x) && isFinite(save.pos.z)) {
    teleport(save.pos.x, save.pos.z, save.pos.yaw);
    if (isFinite(save.pos.pitch)) player.pitch = PURE.clamp(save.pos.pitch, -1.2, 1.2);
    if (save.tour && isFinite(save.tour.index)) tour.index = PURE.clamp(save.tour.index, 0, Math.max(0, tour.total - 1));
    return;
  }
  const start = hallById.entrance || hallById.lobby || halls[0];
  const s = spawnOf(start); teleport(s.x, s.z, s.yaw);
}
function persistPos() {
  persist({ pos: { x: +player.x.toFixed(2), z: +player.z.toFixed(2), yaw: +player.yaw.toFixed(3), pitch: +player.pitch.toFixed(3) },
    hall: currentHall, tour: { index: tour.index, phase: tour.phase } });
}

/* ---------------- halls / HUD ---------------- */
function nearestHall() {
  let best = null, bd = Infinity;
  for (const h of halls) {
    const c = h.center || h.spawn; if (!c) continue;
    // Prefer containment if scene gives hall bounds/range rect
    const b = h.bounds || h.rect;
    if (b && player.x >= b.minX && player.x <= b.maxX && player.z >= b.minZ && player.z <= b.maxZ) return h;
    const d = Math.hypot(player.x - c.x, player.z - c.z);
    if (d < bd) { bd = d; best = h; }
  }
  return best;
}
function hallName(h) { return h ? (lang === "en" ? (h.en || h.fa || h.id) : (h.fa || h.en || h.id)) : "—"; }
function updateHallBadge(force) {
  const h = nearestHall();
  if (!h) return;
  if (force || h.id !== currentHall) {
    const crossed = booted && currentHall && h.id !== currentHall && !transitioning;
    currentHall = h.id;
    const badge = $("hallBadge");
    if (badge && h.accent) badge.style.borderInlineStartColor = h.accent;
    if (crossed && !REDUCED) { // walking through a threshold: soft colour pulse + camera ease
      const el = ensureFade();
      el.style.background = "radial-gradient(ellipse at 50% 45%, " + (h.accent || "#d9b66d") + "33, rgba(5,6,12,.55) 78%)";
      el.classList.add("pulse");
      camEase = Math.max(camEase, 0.55);
      setTimeout(() => el.classList.remove("pulse"), 120);
    }
    $("hallName").textContent = hallName(h);
    const range = lang === "en" ? (h.range_en || h.range || "") : (h.range || h.range_fa || "");
    $("hallRange").textContent = [range, h.floor ? t().floor + " " + h.floor : ""].filter(Boolean).join(" · ");
    document.querySelectorAll("#mapList button").forEach(b => b.classList.toggle("here", b.dataset.hall === h.id));
  }
}
function showEnterHint() {
  const el = $("enterHint");
  el.textContent = isTouch ? t().tapLook : t().clickLook;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 9000);
}

/* ---------------- language ---------------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.title = lang === "en" ? "3D Museum | A Day in the Past" : "موزه‌ی سه‌بعدی | یه روز در گذشته";
  $("brandName").textContent = t().brand; $("brandSub").textContent = t().brandSub;
  $("loadTitle").textContent = t().loading; $("loadText").textContent = t().loadText;
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t()[el.dataset.i18n] || el.textContent);
  $("langBtn").textContent = lang === "en" ? "فارسی" : "EN";
  $("interactBtn").textContent = t().examine;
  const qs = $("qualitySel");
  [...qs.options].forEach(o => o.textContent = t().quality[o.value]);
  qs.value = qualityPref;
  $("mapTitle").textContent = t().mapTitle; $("mapSub").textContent = t().mapSub; $("mapLobby").textContent = t().toLobby;
  $("helpTitle").textContent = t().helpTitle; $("helpSub").textContent = t().helpSub;
  $("helpTour").textContent = t().startTour; $("clearSave").textContent = t().clearSave;
  $("helpGrid").innerHTML = t().helpRows.map(r => `<div><b>${r[0]}:</b> ${r[1]}</div>`).join("");
  $("tourTitle").textContent = t().tourTitle;
  $("modalReport").textContent = t().readReport; $("modalBack").textContent = t().backHall;
  if (!$("modalImg").classList.contains("zoomed")) $("modalZoom").textContent = t().zoom;
  updateHallBadge(true); updateTourHud(); buildMapList();
}

/* ---------------- interactables / modal ---------------- */
function reportOf(item) {
  const d = item.data || {};
  const slug = d.slug || d.reportSlug || (d.report && d.report.slug) || item.slug || item.id;
  return (DATA.reports || []).find(r => r.slug === slug) || d.report || (d.title_fa ? d : null);
}
function itemLabel(item) {
  const d = item.data || {}, r = reportOf(item);
  if (item.type === "portal") {
    const target = hallById[d.target || d.hallId || d.to];
    return t().goTo + " " + (target ? hallName(target) : (lang === "en" ? (d.en || d.fa || t().portal) : (d.fa || d.en || t().portal)));
  }
  if (r && r.title_fa) return t().examine + ": " + r.title_fa;
  const name = lang === "en" ? (d.en || d.title_en || d.fa || d.title_fa) : (d.fa || d.title_fa || d.en);
  return (item.type === "sign" ? t().open + ": " : t().examine + ": ") + (name || t().examine);
}
let focusedItem = null;
function updateFocus() {
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const ray = PURE.raycastInteractables({ x: player.x, y: EYE, z: player.z }, dir, interactables, 6.5);
  const near = PURE.nearestInteractable(player, interactables, 3.2);
  focusedItem = (ray && ray.item) || (near && near.item) || null;
  const prompt = $("prompt");
  if (focusedItem && !modalOpen && !overlayOpen) {
    prompt.textContent = (isTouch ? "" : "E · ") + itemLabel(focusedItem);
    prompt.classList.remove("hidden");
  } else prompt.classList.add("hidden");
  $("crosshair").classList.toggle("hot", !!focusedItem);
  $("interactBtn").classList.toggle("hot", !!focusedItem);
}
function interact(item) {
  item = item || focusedItem; if (!item) return;
  const d = item.data || {};
  if (item.type === "portal") {
    const target = PURE.resolveHallId(d.target || d.hallId || d.to || d.destination, halls);
    if (target && goHall(target)) { toast(hallName(hallById[target])); return; }
  }
  openModal(item);
}
function openModal(item) {
  const d = item.data || {}, r = reportOf(item);
  modalOpen = true; document.exitPointerLock && document.exitPointerLock();
  const title = (r && r.title_fa) || (lang === "en" ? (d.en || d.title_en || d.fa || d.title_fa) : (d.fa || d.title_fa || d.en)) || t().examine;
  $("modalTitle").textContent = title;
  $("modalSub").textContent = [(r && r.subtitle_fa) || d.subtitle_fa || "", t().reportFa].filter(Boolean).join(" ");
  const imgPath = (r && r.img) || d.img || d.image || "";
  const img = $("modalImg");
  img.classList.remove("zoomed"); img.style.transformOrigin = "center";
  $("modalZoom").textContent = t().zoom;
  if (imgPath) { img.src = url(imgPath); img.alt = title; $("modalImgWrap").classList.remove("hidden"); $("modalZoom").classList.remove("hidden"); }
  else { img.removeAttribute("src"); $("modalImgWrap").classList.add("hidden"); $("modalZoom").classList.add("hidden"); }
  const era = (DATA.eras || []).find(e => e.id === ((r && r.era) || d.era));
  const fields = [];
  if (era) fields.push([t().era, lang === "en" ? era.en : era.fa]);
  if (r && r.date_fa) fields.push([t().date, r.date_fa]);
  else if (d.date_fa || d.range) fields.push([t().date, d.date_fa || d.range]);
  if (r && r.episode != null) fields.push([t().episode, String(r.episode)]);
  if (r && r.season != null) fields.push([t().season, String(r.season)]);
  const h = nearestHall(); if (h) fields.push([t().hall, hallName(h)]);
  // Only real, present fields from scene data — never invented provenance.
  for (const k of ["material", "place", "civilization", "use", "importance"]) if (d[k]) fields.push([k, String(d[k])]);
  $("modalFields").innerHTML = fields.map(f => `<div class="field"><small>${f[0]}</small><b></b></div>`).join("");
  [...$("modalFields").querySelectorAll("b")].forEach((b, i) => b.textContent = fields[i][1]);
  $("modalNote").textContent = d.note_fa || d.text_fa || (lang === "en" ? (d.note_en || d.text_en || "") : "") || "";
  const slug = (r && r.slug) || d.slug;
  const link = $("modalReport");
  if (slug) { link.href = url(slug + "/"); link.classList.remove("hidden"); } else link.classList.add("hidden");
  const sheet = $("modal").querySelector(".sheet");
  const hall = hallById[(d.hall || (r && r.hall) || currentHall)] || nearestHall();
  const glow = (era && era.accent) || (hall && hall.accent) || "#d9b66d";
  if (sheet) { sheet.style.setProperty("--glow", glow); sheet.classList.add("glow-on"); }
  try { museum && museum.setHighlight && item.position && museum.setHighlight(item.position.x, item.position.z, glow); } catch (e) {}
  $("modal").classList.remove("hidden");
  if (item.id) { viewed.add(String(item.id)); persist(); }
  $("modalClose").focus();
}
function closeModal() {
  modalOpen = false; $("modal").classList.add("hidden");
  const sheet = $("modal").querySelector(".sheet");
  if (sheet) sheet.classList.remove("glow-on");
  try { museum && museum.clearHighlight && museum.clearHighlight(); } catch (e) {}
}

/* ---------------- map ---------------- */
function mapTransform() {
  const pts = halls.map(h => h.center || h.spawn).filter(Boolean);
  let minX = bounds?.minX ?? Math.min(...pts.map(p => p.x), -40), maxX = bounds?.maxX ?? Math.max(...pts.map(p => p.x), 40);
  let minZ = bounds?.minZ ?? Math.min(...pts.map(p => p.z), -40), maxZ = bounds?.maxZ ?? Math.max(...pts.map(p => p.z), 44);
  const pad = 6; minX -= pad; maxX += pad; minZ -= pad; maxZ += pad;
  const sx = 800 / (maxX - minX), sz = 560 / (maxZ - minZ), s = Math.min(sx, sz);
  const ox = (800 - (maxX - minX) * s) / 2, oz = (560 - (maxZ - minZ) * s) / 2;
  return { x: wx => ox + (wx - minX) * s, y: wz => oz + (wz - minZ) * s, s };
}
let mapPlayerDot = null;
function buildMap() {
  const svg = $("mapSvg"); if (!halls.length) { svg.innerHTML = ""; return; }
  const tr = mapTransform();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let g = "";
  // tour route highlight
  const routePts = tour.route.map(id => hallById[id]).filter(Boolean)
    .map(h => { const c = h.center || h.spawn; return tr.x(c.x).toFixed(1) + "," + tr.y(c.z).toFixed(1); }).join(" ");
  if (routePts) g += `<polyline points="${routePts}" fill="none" stroke="#d9b66d" stroke-width="3" stroke-dasharray="8 6" opacity="0.85"/>`;
  for (const h of halls) {
    const c = h.center || h.spawn; if (!c) continue;
    const b = h.bounds || h.rect;
    const w = b ? Math.max(46, (b.maxX - b.minX) * tr.s) : 92, hh = b ? Math.max(34, (b.maxZ - b.minZ) * tr.s) : 58;
    const x = tr.x(c.x) - w / 2, y = tr.y(c.z) - hh / 2;
    g += `<g class="maphall" data-hall="${esc(h.id)}" style="cursor:pointer" tabindex="0" role="button" aria-label="${esc(hallName(h))}">
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="12"
        fill="${esc(h.accent || "#d9b66d")}" fill-opacity="${h.id === currentHall ? 0.42 : 0.16}" stroke="${esc(h.accent || "#d9b66d")}" stroke-width="${h.id === currentHall ? 3.5 : 1.8}"/>
      <text x="${tr.x(c.x).toFixed(1)}" y="${(tr.y(c.z) - 2).toFixed(1)}" text-anchor="middle" fill="#f1e7d2" font-size="19" font-weight="800" stroke="rgba(0,0,0,.65)" stroke-width="3" paint-order="stroke">${esc(hallName(h))}</text>
      <text x="${tr.x(c.x).toFixed(1)}" y="${(tr.y(c.z) + 17).toFixed(1)}" text-anchor="middle" fill="#e3d3ae" font-size="13.5" font-weight="700">${esc(h.floor ? t().floor + " " + h.floor : "")}</text></g>`;
  }
  g += `<circle id="mapDot" r="8" fill="#ffffff" stroke="#2eb8a8" stroke-width="3"><title>${esc(t().youAreHere)}</title></circle>`;
  svg.innerHTML = g;
  mapPlayerDot = svg.querySelector("#mapDot");
  svg.querySelectorAll(".maphall").forEach(el => {
    const go = () => { closeOverlay(); if (goHall(el.dataset.hall)) toast(hallName(hallById[el.dataset.hall])); };
    el.addEventListener("click", go);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  updateMapDot(); buildMapList();
}
function updateMapDot() {
  if (!mapPlayerDot) return;
  const tr = mapTransform();
  mapPlayerDot.setAttribute("cx", tr.x(player.x).toFixed(1));
  mapPlayerDot.setAttribute("cy", tr.y(player.z).toFixed(1));
}
function buildMapList() {
  const list = $("mapList"); if (!list || !halls.length) return;
  const floors = [...new Set(halls.map(h => h.floor || 1))].sort();
  list.innerHTML = "";
  for (const f of floors) {
    if (floors.length > 1) { const s = document.createElement("span"); s.className = "floorlbl"; s.textContent = t().floor + " " + f; list.appendChild(s); }
    for (const h of halls.filter(h => (h.floor || 1) === f)) {
      const b = document.createElement("button"); b.type = "button"; b.dataset.hall = h.id;
      b.textContent = hallName(h); b.classList.toggle("here", h.id === currentHall);
      if (h.accent) b.style.borderColor = h.accent;
      b.addEventListener("click", () => { closeOverlay(); if (goHall(h.id)) toast(hallName(h)); });
      list.appendChild(b);
    }
  }
}

/* ---------------- tour ---------------- */
function startTour(fromStart) {
  if (!tour.total) return;
  if (fromStart || tour.phase === "done" || tour.phase === "idle" && tour.index === 0) {
    tour = { ...PURE.tourStep({ ...tour, total: tour.total }, "start"), route: tour.route, total: tour.total, dwell: 0 };
  } else {
    tour = { ...PURE.tourStep({ ...tour, total: tour.total }, "resume"), route: tour.route, total: tour.total };
    toast(t().tourResumed);
  }
  tour.movingTo = tour.route[tour.index];
  closeOverlay(); closeModal(); updateTourHud(); persistPos();
}
function tourEvent(ev) {
  tour = { ...PURE.tourStep({ ...tour, total: tour.total }, ev), route: tour.route, total: tour.total, dwell: tour.dwell, movingTo: tour.movingTo };
  if (ev === "next" && tour.phase === "moving") { tour.movingTo = tour.route[tour.index]; tour.dwell = 0; }
  if (tour.phase === "done") toast(t().tourDone, 5000);
  updateTourHud(); persistPos();
}
function updateTourHud() {
  const hud = $("tourHud");
  const active = tour.phase === "moving" || tour.phase === "dwelling";
  hud.classList.toggle("hidden", !active);
  $("tourBtn").innerHTML = "▶ <span>" + (active ? t().tour : (tour.index > 0 && tour.phase !== "done" ? t().resume + " · " + t().tour : t().tour)) + "</span>";
  if (!active) return;
  const cur = hallById[tour.route[tour.index]], nxt = hallById[tour.route[tour.index + 1]];
  $("tourNow").textContent = (tour.index + 1) + "/" + tour.total + " · " + hallName(cur);
  $("tourNext").textContent = nxt ? t().nextIs + " " + hallName(nxt) : t().finish;
  const prog = PURE.tourStep({ ...tour, total: tour.total }, "noop").progress;
  $("tourBar").style.width = prog + "%";
  $("tourTitle").textContent = t().tourTitle + " · " + prog + "%" + (viewed.size ? " · " + t().viewed(viewed.size) : "");
  $("tourPauseBtn").textContent = tour.paused ? t().resume : t().pause;
  $("tourNextBtn").textContent = nxt ? t().next : t().finish;
  $("tourExitBtn").textContent = t().exit;
}
function updateTour(dt) {
  if (tour.paused || modalOpen || overlayOpen) return;
  if (tour.phase === "moving") {
    const target = spawnOf(hallById[tour.movingTo || tour.route[tour.index]]);
    const dx = target.x - player.x, dz = target.z - player.z, d = Math.hypot(dx, dz);
    if (d < 0.6) { tourEvent("arrive"); tour.dwell = 0; const h = hallById[tour.route[tour.index]]; if (h) toast(hallName(h)); return; }
    // Long jumps (other floor/wing) travel instantly; short legs are walked.
    if (d > 34) { teleport(target.x, target.z, target.yaw); tourEvent("arrive"); tour.dwell = 0; return; }
    const sp = 3.4, step = Math.min(d, sp * dt);
    const nx = player.x + (dx / d) * step, nz = player.z + (dz / d) * step;
    const p = PURE.resolveCollision({ x: nx, z: nz }, RADIUS, colliders, bounds);
    const moved = Math.hypot(p.x - player.x, p.z - player.z);
    player.x = p.x; player.z = p.z;
    player.yaw = Math.atan2(-dx, -dz); // face travel direction (three.js -Z forward)
    if (moved < step * 0.25) { // blocked by geometry: complete the leg honestly via spawn
      teleport(target.x, target.z, target.yaw); tourEvent("arrive"); tour.dwell = 0;
    }
  } else if (tour.phase === "dwelling") {
    tour.dwell += dt;
    if (tour.dwell > 14) tourEvent("next"); // auto-advance; Next/Pause/Exit always available
  }
}

/* ---------------- overlays ---------------- */
function openOverlay(id) {
  closeModal(); overlayOpen = id;
  document.exitPointerLock && document.exitPointerLock();
  $(id).classList.remove("hidden");
  if (id === "mapOverlay") { buildMap(); }
}
function closeOverlay() {
  if (overlayOpen) $(overlayOpen).classList.add("hidden");
  overlayOpen = null;
}

/* ---------------- input ---------------- */
function bindUI() {
  const canvas = renderer.domElement;
  if (isTouch) { document.body.classList.add("touch"); $("joy").classList.remove("hidden"); $("interactBtn").classList.remove("hidden"); }

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (k === "escape") { if (modalOpen) closeModal(); else if (overlayOpen) closeOverlay(); return; }
    if (modalOpen || overlayOpen) return;
    if (k === "e" || k === "enter") interact();
    else if (k === "m") openOverlay("mapOverlay");
    else if (k === "h") openOverlay("helpOverlay");
    else if (k === "t") startTour(false);
  });
  addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; });

  canvas.addEventListener("click", () => {
    if (isTouch || modalOpen || overlayOpen) return;
    if (document.pointerLockElement === canvas) { if (focusedItem) interact(); }
    else canvas.requestPointerLock && canvas.requestPointerLock();
  });
  document.addEventListener("mousemove", e => {
    if (document.pointerLockElement !== canvas) return;
    player.yaw -= e.movementX * 0.0022;
    player.pitch = PURE.clamp(player.pitch - e.movementY * 0.0022, -1.25, 1.25);
  });

  // Touch look (drag on canvas) + tap-to-move (short tap, ray to floor plane)
  let touchLook = null, tapStart = null;
  canvas.addEventListener("touchstart", e => {
    const t0 = e.changedTouches[0];
    touchLook = { id: t0.identifier, x: t0.clientX, y: t0.clientY };
    tapStart = { x: t0.clientX, y: t0.clientY, time: performance.now() };
  }, { passive: true });
  canvas.addEventListener("touchmove", e => {
    for (const tc of e.changedTouches) {
      if (!touchLook || tc.identifier !== touchLook.id) continue;
      player.yaw -= (tc.clientX - touchLook.x) * 0.005;
      player.pitch = PURE.clamp(player.pitch - (tc.clientY - touchLook.y) * 0.005, -1.25, 1.25);
      touchLook.x = tc.clientX; touchLook.y = tc.clientY;
    }
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("touchend", e => {
    const t0 = e.changedTouches[0];
    if (tapStart && performance.now() - tapStart.time < 260 &&
        Math.hypot(t0.clientX - tapStart.x, t0.clientY - tapStart.y) < 14 && !modalOpen && !overlayOpen) {
      if (focusedItem) interact();
      else {
        const ndc = new THREE.Vector2((t0.clientX / innerWidth) * 2 - 1, -(t0.clientY / innerHeight) * 2 + 1);
        const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
        const o = rc.ray.origin, d = rc.ray.direction;
        if (d.y < -0.05) {
          const s = -o.y / d.y;
          if (s > 0 && s < 60) tapTarget = { x: o.x + d.x * s, z: o.z + d.z * s };
        }
      }
    }
    touchLook = null; tapStart = null;
  });

  // Joystick
  const joy = $("joy"), knob = $("joyKnob"); let joyId = null;
  const joyMove = tc => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (tc.clientX - cx) / (r.width / 2), dy = (tc.clientY - cy) / (r.height / 2);
    const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    joyVec = { x: dx, y: dy };
    knob.style.transform = `translate(${dx * 34}px,${dy * 34}px)`;
  };
  joy.addEventListener("touchstart", e => { joyId = e.changedTouches[0].identifier; joyMove(e.changedTouches[0]); e.preventDefault(); }, { passive: false });
  joy.addEventListener("touchmove", e => { for (const tc of e.changedTouches) if (tc.identifier === joyId) joyMove(tc); e.preventDefault(); }, { passive: false });
  const joyEnd = e => { for (const tc of e.changedTouches) if (tc.identifier === joyId) { joyId = null; joyVec = { x: 0, y: 0 }; knob.style.transform = ""; } };
  joy.addEventListener("touchend", joyEnd); joy.addEventListener("touchcancel", joyEnd);

  $("interactBtn").addEventListener("click", () => interact());
  $("prompt").addEventListener("click", () => interact());
  $("mapBtn").addEventListener("click", () => openOverlay("mapOverlay"));
  $("helpBtn").addEventListener("click", () => openOverlay("helpOverlay"));
  $("tourBtn").addEventListener("click", () => startTour(false));
  $("langBtn").addEventListener("click", () => { lang = lang === "en" ? "fa" : "en"; persist(); applyLang(); buildMap(); });
  $("qualitySel").addEventListener("change", e => { qualityPref = e.target.value; persist(); applyQuality(); });
  $("modalClose").addEventListener("click", closeModal);
  $("modalBack").addEventListener("click", closeModal);
  $("modal").addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });
  $("modalZoom").addEventListener("click", () => {
    const img = $("modalImg"); img.classList.toggle("zoomed");
    $("modalZoom").textContent = img.classList.contains("zoomed") ? t().unzoom : t().zoom;
  });
  $("modalImg").addEventListener("click", e => {
    const img = e.currentTarget, r = img.getBoundingClientRect();
    img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%";
    img.classList.toggle("zoomed");
    $("modalZoom").textContent = img.classList.contains("zoomed") ? t().unzoom : t().zoom;
  });
  $("mapClose").addEventListener("click", closeOverlay);
  $("helpClose").addEventListener("click", closeOverlay);
  $("mapOverlay").addEventListener("click", e => { if (e.target === $("mapOverlay")) closeOverlay(); });
  $("helpOverlay").addEventListener("click", e => { if (e.target === $("helpOverlay")) closeOverlay(); });
  $("mapLobby").addEventListener("click", () => { closeOverlay(); goHall(hallById.lobby ? "lobby" : tour.route[0]); });
  $("helpTour").addEventListener("click", () => startTour(true));
  $("clearSave").addEventListener("click", () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    save = {}; viewed.clear(); toast(t().cleared); updateTourHud();
  });
  $("tourPauseBtn").addEventListener("click", () => tourEvent(tour.paused ? "resume" : "pause"));
  $("tourNextBtn").addEventListener("click", () => tourEvent("next"));
  $("tourExitBtn").addEventListener("click", () => { tourEvent("exit"); toast(t().saved); });
  addEventListener("beforeunload", persistPos);
  document.addEventListener("visibilitychange", () => { if (document.hidden) persistPos(); });
}

/* ---------------- main loop ---------------- */
let saveTick = 0;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05), elapsed = clock.elapsedTime;
  const frozen = modalOpen || !!overlayOpen;
  if (!frozen) {
    // input vector (keyboard + joystick), camera-relative
    let fwd = (keys.w || keys.ArrowUp ? 1 : 0) - (keys.s || keys.ArrowDown ? 1 : 0) - joyVec.y;
    let str = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0) + joyVec.x;
    const mag = Math.hypot(fwd, str);
    if (mag > 0.05) {
      tapTarget = null;
      if (tour.phase === "moving" && !tour.paused) tourEvent("pause"); // manual control pauses tour walk
      const run = keys.Shift ? 1.7 : 1, speed = 4.2 * run;
      const nf = fwd / Math.max(1, mag), ns = str / Math.max(1, mag);
      const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
      // forward on ground = (-sin yaw, -cos yaw); right = (cos yaw, -sin yaw)
      const wx = (-sin * nf + cos * ns) * speed, wz = (-cos * nf - sin * ns) * speed;
      const k = 1 - Math.exp(-10 * dt);
      player.vx += (wx - player.vx) * k; player.vz += (wz - player.vz) * k;
    } else if (tapTarget) {
      const dx = tapTarget.x - player.x, dz = tapTarget.z - player.z, d = Math.hypot(dx, dz);
      if (d < 0.35) { tapTarget = null; player.vx = player.vz = 0; }
      else { const sp = Math.min(4.2, d * 2.2); player.vx = dx / d * sp; player.vz = dz / d * sp; }
    } else {
      const k = 1 - Math.exp(-12 * dt);
      player.vx += (0 - player.vx) * k; player.vz += (0 - player.vz) * k;
    }
    if (Math.abs(player.vx) > 0.001 || Math.abs(player.vz) > 0.001) {
      const p = PURE.resolveCollision({ x: player.x + player.vx * dt, z: player.z + player.vz * dt }, RADIUS, colliders, bounds);
      // kill velocity into walls so sliding stays smooth
      if (Math.abs(p.x - player.x) < Math.abs(player.vx * dt) * 0.3) player.vx = 0;
      if (Math.abs(p.z - player.z) < Math.abs(player.vz * dt) * 0.3) player.vz = 0;
      player.x = p.x; player.z = p.z;
    }
    updateTour(dt);
  }
  if (camEase > 0 && !REDUCED) {
    camEase = Math.max(0, camEase - dt * 1.5);
    const fov = 68 - Math.sin(Math.min(1, camEase) * Math.PI) * 4.5;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  } else if (camera.fov !== 68) { camera.fov = 68; camera.updateProjectionMatrix(); }
  camera.position.set(player.x, EYE, player.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = player.yaw; camera.rotation.x = player.pitch;
  try { museum && museum.update && museum.update(elapsed, dt); } catch (e) { /* scene animation optional */ }
  updateHallBadge(false);
  if (!frozen) updateFocus();
  if (overlayOpen === "mapOverlay") updateMapDot();
  saveTick += dt; if (saveTick > 4) { saveTick = 0; persistPos(); }
  // FPS-aware auto quality: one downgrade step if sustained < 28fps in auto mode
  if (qualityPref === "auto" && !autoDowngraded && dt > 0) {
    fpsAcc += 1 / dt; fpsN++; fpsTime += dt;
    if (fpsTime > 6) {
      if (fpsAcc / fpsN < 28) {
        autoDowngraded = true;
        qualityPref = effectiveQuality() === "high" ? "medium" : "economy";
        persist(); applyQuality();
      }
      fpsAcc = fpsN = fpsTime = 0;
    }
  }
  renderer.render(scene, camera);
}

boot().catch(e => { console.error(e); window.__museumFallback("startup error"); });
