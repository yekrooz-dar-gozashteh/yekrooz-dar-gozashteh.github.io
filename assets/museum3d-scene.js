/* یه روز در گذشته — 3D museum SCENE module (contract section A).
   Procedural Three.js architecture only: no external models. Everything built
   here is museum scenery; the only exhibits are the project's real report /
   card / era images with their real titles (data.json / window.MUSEUM_DATA).
   Nothing procedural is labeled as a real artifact, and no history, dates,
   provenance or translations are invented: later halls are honest
   «به‌زودی / Coming soon» exhibition spaces showing era imagery only.

   Export: buildMuseum(THREE, opts) -> { group, colliders, interactables,
     halls, bounds, setQuality(q), update(t, dt) }
   opts: { data, lang, baseUrl, quality, fontFamily, imageBase, reducedMotion }
   Colour/VFX (2026-12-13): exclusive black+gold is forbidden. Each hall has
   a civilization palette + signature VFX (volumetric cones, luminous dust,
   projection panels, holograms). Holograms/projections are visual light
   displays only, labelled as such where they carry text — never artifacts.
   Coordinates: meters, y up, player eye 1.7, yaw 0 = facing -Z (north).
   Plan (open atrium, halls around a central lobby):
     entrance S -> lobby (globe, balcony ring, bridges) ->
     prehistory NW · ancient N · classical NE · medieval W · modern E ·
     contemporary SE · library SW (floor 2, lift portal) ·
     gallery E wing (floor 3, lift portal, also walkable via modern hall).
   Adjacent halls also connect through side doors, so the whole building is
   one walkable loop; lift portals are honest teleports to the same spawns. */

const FALLBACK_DATA = {"eras": [{"accent": "#d99a3d", "en": "Paleolithic", "fa": "پارینه‌سنگی", "id": "paleolithic", "img": "images/era-paleo.png", "range_fa": "۳٫۳ میلیون تا ۱۱٬۷۰۰ سال پیش", "status": "active"}, {"accent": "#7fae5a", "en": "Neolithic", "fa": "نوسنگی", "id": "neolithic", "img": "images/era-neo.png", "range_fa": "۱۴ هزار سال پیش تا ۳٫۴ هزار پیش از میلاد", "status": "active"}, {"accent": "#3fa7a0", "en": "Bronze Age", "fa": "عصر برنز", "id": "bronze", "img": "images/era-bronze.png", "range_fa": "۴ هزار تا ۱٫۴ هزار پیش از میلاد", "status": "active"}, {"accent": "#b07cc6", "en": "Ancient Era", "fa": "دوره‌های باستانی", "id": "ancient", "img": "images/era-ancient.png", "range_fa": "۱٫۲ هزار تا ۵۰۰ پیش از میلاد", "status": "soon"}, {"accent": "#6f9fd8", "en": "Classical Age", "fa": "دوران کلاسیک", "id": "classical", "img": "images/era-classic.png", "range_fa": "۵۰۰ پیش از میلاد تا ۴۷۶ میلادی", "status": "soon"}, {"accent": "#c65d4e", "en": "Middle Ages", "fa": "دوران میانه", "id": "medieval", "img": "images/era-medieval.png", "range_fa": "۴۷۶ تا ۱۴۹۲ میلادی", "status": "soon"}, {"accent": "#d8c26f", "en": "Modern Age", "fa": "دوران جدید", "id": "modern", "img": "images/era-modern.png", "range_fa": "۱۴۹۲ تا ۱۹۴۵ میلادی", "status": "soon"}, {"accent": "#8fd0c5", "en": "Contemporary Era", "fa": "دنیای معاصر", "id": "contemporary", "img": "images/era-contemp.png", "range_fa": "۱۹۴۵ تا امروز", "status": "soon"}], "reports": [{"date_fa": "~۳٫۳ میلیون سال پیش — ۱۱٬۷۰۰ سال پیش", "episode": "مقدمه", "era": "paleolithic", "img": "images/card-paleo-intro.jpg", "season": 1, "slug": "paleo-intro", "subtitle_fa": "نمای کلی فصل پارینه‌سنگی", "title_fa": "معرفی فصل"}, {"date_fa": "~۳٫۳ میلیون سال پیش", "episode": 1, "era": "paleolithic", "img": "images/card-paleo-1.jpg", "season": 1, "slug": "paleo-ep1", "subtitle_fa": "نخستین ابزارهای انسان", "title_fa": "ابزار سنگی"}, {"date_fa": "~۱ میلیون سال پیش", "episode": 2, "era": "paleolithic", "img": "images/card-paleo-2.jpg", "season": 1, "slug": "paleo-ep2", "subtitle_fa": "تسخیر آتش", "title_fa": "آتش"}, {"date_fa": "~۴۵٬۰۰۰ سال پیش", "episode": 3, "era": "paleolithic", "img": "images/card-paleo-3.jpg", "season": 1, "slug": "paleo-ep3", "subtitle_fa": "شکار بزرگ‌ترین جانور عصر یخبندان", "title_fa": "شکار ماموت"}, {"date_fa": "~۴۵٬۰۰۰ سال پیش", "episode": 4, "era": "paleolithic", "img": "images/card-paleo-4.jpg", "season": 1, "slug": "paleo-ep4", "subtitle_fa": "برخورد دو انسان", "title_fa": "نئاندرتال‌ها در برابر انسان خردمند"}, {"date_fa": "~۵۱٬۲۰۰ سال پیش", "episode": 5, "era": "paleolithic", "img": "images/card-paleo-5.jpg", "season": 1, "slug": "paleo-ep5", "subtitle_fa": "نخستین نقاشی‌های انسان", "title_fa": "هنر غار"}, {"date_fa": "~۱۰۰٬۰۰۰ سال پیش", "episode": 6, "era": "paleolithic", "img": "images/card-paleo-6.jpg", "season": 1, "slug": "paleo-ep6", "subtitle_fa": "نخستین آیین‌های خاکسپاری", "title_fa": "تدفین"}, {"date_fa": "~۷۰٬۰۰۰ سال پیش", "episode": 7, "era": "paleolithic", "img": "images/card-paleo-7.jpg", "season": 1, "slug": "paleo-ep7", "subtitle_fa": "سفر انسان به سراسر جهان", "title_fa": "مهاجرت بزرگ"}, {"date_fa": "پارینه‌سنگی پسین", "episode": 8, "era": "paleolithic", "img": "images/card-paleo-8.jpg", "season": 1, "slug": "paleo-ep8", "subtitle_fa": "از اشاره تا سخن", "title_fa": "زبان"}, {"date_fa": "~۴۲٬۰۰۰ سال پیش", "episode": 9, "era": "paleolithic", "img": "images/card-paleo-9.jpg", "season": 1, "slug": "paleo-ep9", "subtitle_fa": "ماهیگیری و ابزارهای استخوانی", "title_fa": "ماهیگیری"}, {"date_fa": "~۱۴٬۰۰۰ سال پیش", "episode": 1, "era": "neolithic", "img": "images/card-neo-1.jpg", "season": 2, "slug": "neolithic-ep1", "subtitle_fa": "از پایان عصر یخبندان تا ناتوفی‌ها", "title_fa": "یخ‌ها عقب می‌نشینند"}, {"date_fa": "~۱۵۲۵–۱۴۷۹ پیش از میلاد", "episode": 14, "era": "bronze", "img": "images/card-bronze-14-kings.jpg", "season": 3, "slug": "three-kings", "subtitle_fa": "آمنحوتپ اول، تحوتموس اول و تحوتموس دوم — مصر امپراتوری می‌شود", "title_fa": "سه پادشاه"}, {"date_fa": "۱۴۷۹–۱۴۵۸ پیش از میلاد", "episode": 15, "era": "bronze", "img": "images/feat-egypt.jpg", "season": 3, "slug": "hatshepsut", "subtitle_fa": "زنی که فرعون شد — داستان کامل، با منابع و جزئیات", "title_fa": "هتشپسوت"}], "upcoming": [{"date_fa": "~۹٬۶۰۰ پیش از میلاد", "episode": 2, "era": "neolithic", "img": "images/card-neo-2.jpg", "season": 2, "subtitle_fa": "گوبکلی‌تپه و اریحا", "title_fa": "نخستین بناهای بزرگ"}, {"date_fa": "~۹٬۵۰۰ پیش از میلاد", "episode": 3, "era": "neolithic", "img": "images/card-neo-3.jpg", "season": 2, "subtitle_fa": "از برداشت غلات وحشی تا هشت گیاه بنیان‌گذار", "title_fa": "دانه‌هایی که ماندند"}, {"date_fa": "~۱۱٬۰۰۰ سال پیش", "episode": 4, "era": "neolithic", "img": "images/card-neo-4.jpg", "season": 2, "subtitle_fa": "سگ نخست آمد — همراه، نه دام", "title_fa": "نخستین گله‌ها"}, {"date_fa": "~۸٬۸۰۰ پیش از میلاد", "episode": 5, "era": "neolithic", "img": "images/card-neo-5.jpg", "season": 2, "subtitle_fa": "از خانه‌ی گرد تا شهری بدون خیابان", "title_fa": "نخستین روستاها"}, {"date_fa": "~۹٬۰۰۰–۷٬۰۰۰ پیش از میلاد", "episode": 6, "era": "neolithic", "img": "images/card-neo-6.jpg", "season": 2, "subtitle_fa": "مراکز مستقل کشاورزی در سراسر جهان", "title_fa": "پیچیدگی"}, {"date_fa": "~۷٬۰۰۰ پیش از میلاد", "episode": 7, "era": "neolithic", "img": "images/card-neo-7.jpg", "season": 2, "subtitle_fa": "سفال و ابزارهای تازه", "title_fa": "جعبه‌ابزار"}, {"date_fa": "~۵٬۰۰۰–۳٬۴۰۰ پیش از میلاد", "episode": 8, "era": "neolithic", "img": "images/card-neo-8.jpg", "season": 2, "subtitle_fa": "مگالیت‌ها و نخستین شهرها", "title_fa": "نوسنگی پسین — به‌سوی برنز"}, {"date_fa": "~۹٬۰۰۰–۵٬۰۰۰ پیش از میلاد", "episode": 9, "era": "neolithic", "img": "images/card-neo-9.jpg", "season": 2, "subtitle_fa": "وقتی صحرا سبز بود", "title_fa": "صحرا سبز"}, {"date_fa": "~۷٬۰۰۰ پیش از میلاد", "episode": 10, "era": "neolithic", "img": "images/card-neo-10.jpg", "season": 2, "subtitle_fa": "کشاورزی به اروپا می‌رسد", "title_fa": "کشاورزی به غرب می‌آید"}, {"date_fa": "~۴٬۰۰۰ پیش از میلاد", "episode": 1, "era": "bronze", "img": "images/card-bronze-1.jpg", "season": 3, "subtitle_fa": "نخستین شهرها", "title_fa": "سومر"}, {"date_fa": "~۳٬۵۰۰ پیش از میلاد", "episode": 2, "era": "bronze", "img": "images/card-bronze-2.jpg", "season": 3, "subtitle_fa": "نخستین شهر بزرگ", "title_fa": "اوروک"}, {"date_fa": "~۳٬۵۰۰ پیش از میلاد", "episode": 3, "era": "bronze", "img": "images/card-bronze-3.jpg", "season": 3, "subtitle_fa": "از چرخ سفال تا کاروان‌های بازرگانی", "title_fa": "چرخ و تجارت"}, {"date_fa": "~۳٬۳۰۰ پیش از میلاد", "episode": 4, "era": "bronze", "img": "images/card-bronze-4.jpg", "season": 3, "subtitle_fa": "فلز برنز", "title_fa": "برنز"}, {"date_fa": "~۲٬۷۰۰ پیش از میلاد", "episode": 5, "era": "bronze", "img": "images/card-bronze-5.jpg", "season": 3, "subtitle_fa": "پادشاه اوروک", "title_fa": "گیلگمش"}, {"date_fa": "~۲٬۶۰۰ پیش از میلاد", "episode": 6, "era": "bronze", "img": "images/card-bronze-6.jpg", "season": 3, "subtitle_fa": "گنجینه‌های اور", "title_fa": "مقبره‌های سلطنتی اور"}, {"date_fa": "~۳٬۲۰۰–۱٬۸۰۰ پیش از میلاد", "episode": "ویژه", "era": "bronze", "img": "images/card-bronze-special.jpg", "season": 3, "subtitle_fa": "قسمت ویژه", "title_fa": "شهر سوخته"}, {"date_fa": "~۲٬۳۳۴ پیش از میلاد", "episode": 7, "era": "bronze", "img": "images/card-bronze-7.jpg", "season": 3, "subtitle_fa": "نخستین امپراتوری", "title_fa": "سارگون"}, {"date_fa": "~۲٬۱۱۲ پیش از میلاد", "episode": 8, "era": "bronze", "img": "images/card-bronze-8.jpg", "season": 3, "subtitle_fa": "بازسازی سومر", "title_fa": "اور-نامو"}, {"date_fa": "~۲٬۰۰۴ پیش از میلاد", "episode": 9, "era": "bronze", "img": "images/card-bronze-9.jpg", "season": 3, "subtitle_fa": "پایان یک دوران", "title_fa": "سقوط اور"}, {"date_fa": "~۲٬۰۰۰–۱۷۶۳ پیش از میلاد", "episode": 10, "era": "bronze", "img": "images/card-bronze-10.jpg", "season": 3, "subtitle_fa": "پس از سقوط اور", "title_fa": "ایسین-لارسا"}, {"date_fa": "۱۷۹۲–۱۷۵۰ پیش از میلاد", "episode": 11, "era": "bronze", "img": "images/card-bronze-11.jpg", "season": 3, "subtitle_fa": "قدرت از راه قانون", "title_fa": "حمورابی"}, {"date_fa": "۱۷۴۹–۱۷۱۲ پیش از میلاد", "episode": 12, "era": "bronze", "img": "images/card-bronze-12.jpg", "season": 3, "subtitle_fa": "امپراتوری پس از حمورابی", "title_fa": "سامسو-ایلونا"}, {"date_fa": "~۱۵۵۰ پیش از میلاد", "episode": 13, "era": "bronze", "img": "images/card-bronze-13.jpg", "season": 3, "subtitle_fa": "احمس و آزادی مصر", "title_fa": "آزادی مصر"}, {"date_fa": "۱۴۷۹–۱۴۲۵ پیش از میلاد", "episode": 16, "era": "bronze", "img": "images/card-bronze-16.jpg", "season": 3, "subtitle_fa": "پادشاهی که با جنگ امپراتوری را ساخت", "title_fa": "تحوتموس سوم"}], "instagram": "https://www.instagram.com/yekrooz.dar.gozashteh/", "instagram_handle": "@yekrooz.dar.gozashteh", "site": "https://yekrooz-dar-gozashteh.github.io/"};

const ERA_TO_HALL = {
  paleolithic: "prehistory", neolithic: "prehistory",
  bronze: "ancient", ancient: "ancient",
  classical: "classical", medieval: "medieval",
  modern: "modern", contemporary: "contemporary",
};

export function buildMuseum(THREE, opts = {}) {
  const data = (opts.data && (opts.data.reports || opts.data.eras)) ? opts.data : (FALLBACK_DATA || { eras: [], reports: [], upcoming: [] });
  const eras = {}; for (const e of data.eras || []) eras[e.id] = e;
  const reports = data.reports || [];
  const upcoming = data.upcoming || [];
  const baseUrl = typeof opts.baseUrl === "string" ? opts.baseUrl : "/";
  const imgUrl = p => {
    if (!p) return "";
    if (/^(https?:)?\/\//i.test(p) || p.charAt(0) === "/") return p;
    return (opts.imageBase || baseUrl) + p; // e.g. "../images/card-paleo-1.jpg" or "/images/…"
  };
  const FA_FONT = opts.fontFamily || "'Estedad','Vazirmatn',Tahoma,sans-serif";
  const EN_FONT = "'Cinzel',Georgia,serif";
  let reducedMotion = !!opts.reducedMotion;

  /* ---------------- deterministic rng ---------------- */
  let seed = 20261213;
  const rng = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + rng() * (b - a);

  const group = new THREE.Group(); group.name = "museum3d";
  const decor = new THREE.Group(); decor.name = "decor-quality"; group.add(decor);
  const shaftGroup = new THREE.Group(); shaftGroup.name = "light-shafts"; group.add(shaftGroup);
  const glowGroup = new THREE.Group(); glowGroup.name = "glow-discs"; group.add(glowGroup);
  const coneGroup = new THREE.Group(); coneGroup.name = "vfx-cones"; group.add(coneGroup);
  const particleGroup = new THREE.Group(); particleGroup.name = "vfx-particles"; group.add(particleGroup);
  const holoGroup = new THREE.Group(); holoGroup.name = "vfx-holograms"; group.add(holoGroup);
  const colliders = [];
  const interactables = [];
  const animated = { portals: [], flicker: [], spinners: [], holograms: [], projections: [], flames: [], particles: [], coneMats: [] };
  const allTextures = [];

  const addCollider = (minX, maxX, minZ, maxZ) => { colliders.push({ minX, maxX, minZ, maxZ }); };
  const boxCollider = (x, z, hx, hz) => addCollider(x - hx, x + hx, z - hz, z + hz);

  /* ---------------- canvas textures ---------------- */
  const hasCanvas = typeof document !== "undefined" && document.createElement;
  function canvasTex(w, h, draw, repeat) {
    if (!hasCanvas) return null;
    try {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d"); if (!ctx) return null;
      draw(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      if ("colorSpace" in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
      allTextures.push(t);
      return t;
    } catch (e) { return null; }
  }
  function fitFont(ctx, text, weight, size, family, maxW) {
    let s = size;
    ctx.font = weight + " " + s + "px " + family;
    while (s > 10 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = weight + " " + s + "px " + family; }
    return s;
  }
  // Sign / plaque texture: FA (RTL, correctly shaped by canvas) over EN.
  function signTex({ fa, en, sub, accent = "#d9b66d", w = 1024, h = 256, bg = "#14100a" }) {
    return canvasTex(w, h, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#211a10"); g.addColorStop(0.5, bg); g.addColorStop(1, "#0d0a06");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.strokeStyle = "rgba(217,182,109,.45)"; ctx.lineWidth = 2; ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.fillStyle = accent;
      for (const [cx, cy] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
      }
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const lines = [];
      if (fa) lines.push({ t: fa, fa: true, size: h * 0.34, color: "#f4ead2", weight: "700" });
      if (en) lines.push({ t: en.toUpperCase(), fa: false, size: h * 0.17, color: accent, weight: "600" });
      if (sub) lines.push({ t: sub, fa: true, size: h * 0.15, color: "#c9b896", weight: "400" });
      const total = lines.reduce((a, l) => a + l.size * 1.28, 0);
      let y = h / 2 - total / 2;
      for (const l of lines) {
        y += l.size * 0.64;
        fitFont(ctx, l.t, l.weight, l.size, l.fa ? FA_FONT : EN_FONT, w - 130);
        ctx.direction = l.fa ? "rtl" : "ltr";
        try { ctx.letterSpacing = l.fa ? "0px" : "4px"; } catch (e) { /* older canvas */ }
        ctx.fillStyle = l.color; ctx.fillText(l.t, w / 2, y);
        y += l.size * 0.64;
      }
      // divider diamond between FA and EN
      if (fa && en) {
        ctx.fillStyle = accent; ctx.save();
        ctx.translate(w / 2, h / 2 - total / 2 + lines[0].size * 1.28 - 2); ctx.rotate(Math.PI / 4);
        ctx.fillRect(-7, -7, 14, 14); ctx.restore();
      }
    });
  }
  function plaqueTex(title, sub, accent = "#d9b66d") {
    return signTex({ fa: title, sub: sub || "", accent, w: 768, h: 224 });
  }
  // Procedural surface textures (scenery materials, never labeled artifacts).
  function surfaceTex(kind, base, fleck, w = 512, h = 512) {
    return canvasTex(w, h, (ctx) => {
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      if (kind === "stone" || kind === "rough") {
        for (let i = 0; i < 5200; i++) {
          ctx.fillStyle = fleck[Math.floor(rng() * fleck.length)];
          ctx.globalAlpha = rr(0.05, 0.3);
          const s = kind === "rough" ? rr(3, 16) : rr(1, 5);
          ctx.fillRect(rng() * w, rng() * h, s, s * rr(0.4, 1));
        }
        ctx.globalAlpha = 1;
        if (kind === "stone") { // ashlar joints
          ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 3;
          for (let y = 0; y <= h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          for (let row = 0; row < 4; row++) for (let x = (row % 2) * 128; x <= w; x += 256) {
            ctx.beginPath(); ctx.moveTo(x, row * 128); ctx.lineTo(x, row * 128 + 128); ctx.stroke();
          }
        }
      } else if (kind === "marble") {
        for (let i = 0; i < 46; i++) {
          ctx.strokeStyle = fleck[Math.floor(rng() * fleck.length)];
          ctx.globalAlpha = rr(0.08, 0.32); ctx.lineWidth = rr(0.6, 2.6);
          ctx.beginPath(); let x = rng() * w, y = 0; ctx.moveTo(x, y);
          while (y < h) { y += rr(24, 70); x += rr(-46, 46); ctx.lineTo(x, y); }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (kind === "wood") {
        for (let x = 0; x < w; x += 4) {
          ctx.fillStyle = fleck[Math.floor(rng() * fleck.length)];
          ctx.globalAlpha = rr(0.12, 0.4); ctx.fillRect(x, 0, rr(1, 4), h);
        }
        ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 3;
        for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      } else if (kind === "panel") { // dark museum wall with moulded panels
        const grd = ctx.createLinearGradient(0, 0, 0, h);
        grd.addColorStop(0, "rgba(255,230,190,.10)"); grd.addColorStop(0.55, "rgba(0,0,0,0)"); grd.addColorStop(1, "rgba(0,0,0,.42)");
        ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600; i++) {
          ctx.fillStyle = fleck[Math.floor(rng() * fleck.length)];
          ctx.globalAlpha = rr(0.03, 0.13); ctx.fillRect(rng() * w, rng() * h, rr(1, 4), rr(1, 4));
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(217,182,109,.34)"; ctx.lineWidth = 3; ctx.strokeRect(42, 42, w - 84, h - 84);
        ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 5; ctx.strokeRect(58, 58, w - 116, h - 116);
        ctx.strokeStyle = "rgba(217,182,109,.18)"; ctx.lineWidth = 2; ctx.strokeRect(70, 70, w - 140, h - 140);
      } else if (kind === "floor") {
        const tile = 128;
        for (let ty = 0; ty < h / tile; ty++) for (let tx = 0; tx < w / tile; tx++) {
          ctx.fillStyle = (tx + ty) % 2 ? "rgba(255,235,200,.045)" : "rgba(0,0,0,.16)";
          ctx.fillRect(tx * tile, ty * tile, tile, tile);
          for (let i = 0; i < 240; i++) {
            ctx.fillStyle = fleck[Math.floor(rng() * fleck.length)];
            ctx.globalAlpha = rr(0.04, 0.2);
            ctx.fillRect(tx * tile + rng() * tile, ty * tile + rng() * tile, rr(1, 3), rr(1, 3));
          }
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = "rgba(217,182,109,.28)"; ctx.lineWidth = 2;
        for (let i = 0; i <= w; i += tile) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
      } else if (kind === "coffer") {
        const cell = 128;
        for (let ty = 0; ty < h / cell; ty++) for (let tx = 0; tx < w / cell; tx++) {
          const x = tx * cell, y = ty * cell;
          ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(x + 16, y + 16, cell - 32, cell - 32);
          ctx.strokeStyle = "rgba(217,182,109,.5)"; ctx.lineWidth = 3; ctx.strokeRect(x + 16, y + 16, cell - 32, cell - 32);
          ctx.strokeStyle = "rgba(217,182,109,.25)"; ctx.lineWidth = 2; ctx.strokeRect(x + 32, y + 32, cell - 64, cell - 64);
          ctx.fillStyle = "rgba(217,182,109,.55)";
          ctx.save(); ctx.translate(x + cell / 2, y + cell / 2); ctx.rotate(Math.PI / 4); ctx.fillRect(-8, -8, 16, 16); ctx.restore();
        }
      }
    }, true);
  }
  const glowTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,.52)"); g.addColorStop(0.32, "rgba(255,255,255,.24)"); g.addColorStop(0.62, "rgba(255,255,255,.08)"); g.addColorStop(0.85, "rgba(255,255,255,.02)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  // Stylised armillary globe skin: dark ocean, brass graticule + continent masses.
  const globeTex = canvasTex(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#123a4d"); g.addColorStop(0.5, "#17556b"); g.addColorStop(1, "#0d2c40");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const px = lon => (lon + 180) / 360 * w, py = lat => (90 - lat) / 180 * h;
    const land = [
      [[-168, 66], [-140, 70], [-125, 72], [-110, 68], [-95, 69], [-85, 66], [-80, 62], [-78, 58], [-65, 50], [-70, 44], [-74, 39], [-76, 35], [-81, 31], [-81, 25], [-84, 30], [-89, 30], [-94, 29], [-97, 26], [-97, 22], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83, 9], [-79, 9], [-83, 15], [-90, 14], [-97, 16], [-105, 20], [-110, 24], [-114, 30], [-117, 33], [-122, 37], [-124, 46], [-130, 55], [-150, 60], [-165, 60]],
      [[-79, 9], [-72, 12], [-64, 10], [-52, 5], [-44, -3], [-35, -8], [-39, -13], [-40, -21], [-48, -26], [-52, -33], [-58, -39], [-65, -45], [-68, -50], [-71, -54], [-74, -50], [-73, -44], [-73, -37], [-71, -30], [-70, -20], [-75, -15], [-79, -8], [-80, -4], [-77, 4]],
      [[-17, 15], [-10, 31], [0, 36], [10, 37], [11, 34], [20, 32], [30, 31], [34, 28], [38, 22], [43, 12], [51, 12], [48, 5], [41, -2], [40, -10], [36, -20], [33, -26], [28, -33], [20, -35], [17, -32], [14, -22], [12, -15], [9, -1], [9, 4], [-8, 5], [-13, 8]],
      [[-9, 37], [-9, 43], [-2, 49], [0, 51], [5, 53], [8, 55], [8, 57], [18, 56], [21, 60], [25, 66], [32, 70], [45, 68], [60, 69], [75, 72], [95, 76], [110, 74], [130, 72], [150, 70], [170, 67], [178, 65], [162, 60], [156, 51], [142, 50], [140, 40], [129, 33], [122, 31], [120, 25], [108, 15], [104, 8], [100, 6], [98, 10], [92, 16], [89, 22], [80, 13], [77, 8], [72, 20], [66, 25], [57, 26], [52, 25], [48, 30], [44, 29], [43, 12], [39, 21], [35, 29], [36, 36], [30, 36], [27, 37], [22, 37], [19, 40], [15, 38], [10, 44], [3, 43], [0, 39], [-2, 37]],
      [[113, -22], [114, -28], [115, -34], [118, -35], [124, -33], [130, -32], [136, -35], [140, -38], [145, -38], [150, -37], [153, -30], [153, -25], [151, -20], [146, -19], [142, -11], [142, -14], [136, -15], [132, -11], [126, -14], [122, -17], [117, -20]],
    ];
    const landCols = ["rgba(201,162,90,.95)", "rgba(122,168,92,.95)", "rgba(196,120,64,.95)",
      "rgba(216,190,120,.95)", "rgba(94,178,164,.95)"];
    land.forEach((poly, li) => {
      ctx.beginPath();
      poly.forEach(([lon, lat], i) => i ? ctx.lineTo(px(lon), py(lat)) : ctx.moveTo(px(lon), py(lat)));
      ctx.closePath();
      ctx.fillStyle = landCols[li % landCols.length]; ctx.fill();
      ctx.strokeStyle = "rgba(255,240,200,.85)"; ctx.lineWidth = 1.6; ctx.stroke();
    });
    ctx.strokeStyle = "rgba(160,225,220,.4)"; ctx.lineWidth = 1;
    for (let lon = -180; lon < 180; lon += 20) { ctx.beginPath(); ctx.moveTo(px(lon), 0); ctx.lineTo(px(lon), h); ctx.stroke(); }
    for (let lat = -60; lat <= 60; lat += 20) { ctx.beginPath(); ctx.moveTo(0, py(lat)); ctx.lineTo(w, py(lat)); ctx.stroke(); }
  });


  // Woven runner carpet: deep red field, brass border bands, diamond medallions.
  const carpetTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#380d16"; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = (x + y) % 6 ? "rgba(255,190,160,.05)" : "rgba(0,0,0,.22)";
      ctx.fillRect(x, y, 3, 2);
    }
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = ["#571826", "#2a0810", "#6d2432"][Math.floor(rng() * 3)];
      ctx.globalAlpha = rr(0.08, 0.3); ctx.fillRect(rng() * w, rng() * h, rr(1, 4), rr(1, 2));
    }
    ctx.globalAlpha = 1;
    for (const bx of [0, w - 46]) { // brass border bands with woven diamonds
      ctx.fillStyle = "#241016"; ctx.fillRect(bx, 0, 46, h);
      ctx.fillStyle = "#c9a25a"; ctx.fillRect(bx === 0 ? 42 : bx, 0, 4, h);
      ctx.fillStyle = "#8a6a33"; ctx.fillRect(bx === 0 ? 34 : bx + 8, 0, 2, h);
      for (let y = 32; y < h; y += 64) {
        ctx.save(); ctx.translate(bx + 23, y); ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = "rgba(217,182,109,.85)"; ctx.lineWidth = 3; ctx.strokeRect(-11, -11, 22, 22);
        ctx.fillStyle = "rgba(217,182,109,.5)"; ctx.fillRect(-4, -4, 8, 8); ctx.restore();
      }
    }
    for (let y = 64; y < h; y += 128) { // centre medallions
      ctx.save(); ctx.translate(w / 2, y); ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = "rgba(201,162,90,.55)"; ctx.lineWidth = 4; ctx.strokeRect(-52, -52, 104, 104);
      ctx.strokeStyle = "rgba(201,162,90,.3)"; ctx.lineWidth = 2; ctx.strokeRect(-34, -34, 68, 68);
      ctx.fillStyle = "rgba(201,162,90,.35)"; ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    }
  }, true);
  if (carpetTex) carpetTex.repeat.set(1, 5);

  /* ---------------- image textures (real site images) ---------------- */
  const texCache = new Map();
  let loader = null;
  try { loader = opts.textureLoader || new THREE.TextureLoader(); } catch (e) { loader = null; }
  function imageTex(path) {
    const url = imgUrl(path);
    if (texCache.has(url)) return texCache.get(url);
    let tex = null;
    if (loader && loader.load) {
      try {
        tex = loader.load(url, t => { t.needsUpdate = true; }, undefined, () => { /* keep placeholder colour */ });
        if (tex) {
          if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8; allTextures.push(tex);
        }
      } catch (e) { tex = null; }
    }
    texCache.set(url, tex);
    return tex;
  }
  function imageMat(path, glow = 0.64) {
    const tex = imageTex(path);
    return new THREE.MeshStandardMaterial({
      map: tex || null, color: tex ? 0xffffff : 0x3a2f1e,
      roughness: 0.62, metalness: 0.04,
      emissive: 0xffffff, emissiveMap: tex || null, emissiveIntensity: tex ? glow : 0,
    });
  }

  /* ---------------- materials ---------------- */
  const std = o => new THREE.MeshStandardMaterial(o);
  const MAT = {
    brass: std({ color: 0xc9a25a, metalness: 0.88, roughness: 0.34 }),
    brassDark: std({ color: 0x8a6a33, metalness: 0.85, roughness: 0.45 }),
    ironDark: std({ color: 0x2a2622, metalness: 0.72, roughness: 0.5 }),
    chrome: std({ color: 0xb8c4c9, metalness: 0.95, roughness: 0.18 }),
    wallLobby: std({ map: surfaceTex("panel", "#3a2c1c", ["#d9b66d", "#1d4a4a", "#5a4630", "#4a2a3a"]), color: 0xe0cdaa, roughness: 0.86 }),
    wallPre: std({ map: surfaceTex("rough", "#54331c", ["#8a5a30", "#3a2110", "#b07a3e", "#6e3a1e"]), color: 0xd8b490, roughness: 0.98 }),
    wallAncient: std({ map: surfaceTex("stone", "#7d6238", ["#a8895a", "#5a4626", "#c9a86a", "#2e5a6e"]), color: 0xe2cda4, roughness: 0.92 }),
    wallClassical: std({ map: surfaceTex("marble", "#a8b4bc", ["#e8f0f4", "#7a94a4", "#ffffff", "#4a7a9e"]), color: 0xeef2f4, roughness: 0.5 }),
    wallMedieval: std({ map: surfaceTex("stone", "#3c3444", ["#5a4e6e", "#28222e", "#6e5e7e", "#4a2e3e"]), color: 0xc0b4c8, roughness: 0.96 }),
    wallModern: std({ map: surfaceTex("wood", "#4c341c", ["#7a552e", "#32200e", "#9e7440", "#6e4a2a"]), color: 0xd8b88e, roughness: 0.72 }),
    wallContemp: std({ map: surfaceTex("panel", "#1c1e33", ["#6a5cff", "#101222", "#2e8a9e", "#3a2e6e"]), color: 0xb4bce0, roughness: 0.42, metalness: 0.45 }),
    wallLibrary: std({ map: surfaceTex("wood", "#2e2a14", ["#4a5226", "#1c1a08", "#6d6a34", "#3a4a2a"]), color: 0xc4bc8e, roughness: 0.78 }),
    wallGallery: std({ map: surfaceTex("panel", "#2e2c28", ["#c9c2b2", "#16140f", "#5a564c"]), color: 0xd4cec0, roughness: 0.84 }),
    stone: std({ map: surfaceTex("stone", "#5c4a32", ["#7a6242", "#3d2f1e", "#99805c"]), color: 0xcdbb9c, roughness: 0.94 }),
    marble: std({ map: surfaceTex("marble", "#9aa0a6", ["#d4d9de", "#6a7076", "#f0f3f5"]), color: 0xe2e6ea, roughness: 0.42 }),
    woodDark: std({ map: surfaceTex("wood", "#2e1d0e", ["#4a3016", "#180d04", "#5f3f1e"]), color: 0xb08c5e, roughness: 0.7 }),
    pedestalDark: std({ color: 0x1e1a16, roughness: 0.5, metalness: 0.3 }),
    pedestalStone: std({ map: surfaceTex("rough", "#55452f", ["#72603f", "#382b1a", "#8f7752"]), color: 0xc9b48f, roughness: 0.95 }),
    pedestalWhite: std({ color: 0xd8d5cc, roughness: 0.38, metalness: 0.08 }),
    clothRed: std({ color: 0x8e2432, roughness: 0.92 }),
    clothTeal: std({ color: 0x14504c, roughness: 0.92 }),
    clothSapphire: std({ color: 0x24408e, roughness: 0.92 }),
    clothEmerald: std({ color: 0x1e6e46, roughness: 0.92 }),
    clothPurple: std({ color: 0x4e2e7e, roughness: 0.92 }),
    copper: std({ color: 0xb06a3a, metalness: 0.9, roughness: 0.32 }),
    lapis: std({ color: 0x24449e, emissive: 0x1c3a8e, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.2 }),
    turquoise: std({ color: 0x2eb8a8, emissive: 0x1e8a7e, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.2 }),
    parchment: std({ color: 0xd8c096, roughness: 0.9 }),
    darkGlass: new THREE.MeshPhysicalMaterial({ color: 0x2a2e52, metalness: 0.35, roughness: 0.1,
      clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.8, side: THREE.DoubleSide }),
    emissiveViolet: std({ color: 0xcabfff, emissive: 0x7a5cff, emissiveIntensity: 2.2, roughness: 0.4 }),
    emissiveTeal: std({ color: 0xbff5ec, emissive: 0x2ed8c4, emissiveIntensity: 2.0, roughness: 0.4 }),
    carpet: std({ map: carpetTex, color: 0xd8c8c0, roughness: 0.98 }),
    carpetTeal: std({ color: 0x123c3a, roughness: 0.98 }),
    ceiling: std({ map: surfaceTex("coffer", "#45331f", []), color: 0xe2cc9e, roughness: 0.9, side: THREE.DoubleSide }),
    ceilingDark: std({ map: surfaceTex("coffer", "#33291d", []), color: 0xcbb58c, roughness: 0.95, side: THREE.DoubleSide }),
    emissiveWarm: std({ color: 0xffd9a0, emissive: 0xffbe6e, emissiveIntensity: 2.4, roughness: 0.4 }),
    emissiveCool: std({ color: 0xd8f4ee, emissive: 0x9fe0d4, emissiveIntensity: 2.0, roughness: 0.4 }),
    coal: std({ color: 0x2a1408, emissive: 0xff5a18, emissiveIntensity: 1.6, roughness: 1 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xd8f0ee, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16,
      clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.7,
      specularIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false,
    }),
  };
  const ENV_MATS = [[MAT.brass, 0.95], [MAT.brassDark, 0.8], [MAT.chrome, 1.55], [MAT.copper, 1.15],
    [MAT.ironDark, 0.55], [MAT.marble, 0.55], [MAT.stone, 0.25], [MAT.wallClassical, 0.4],
    [MAT.wallContemp, 0.85], [MAT.wallLobby, 0.3], [MAT.wallAncient, 0.28], [MAT.wallMedieval, 0.22],
    [MAT.wallModern, 0.3], [MAT.wallLibrary, 0.25], [MAT.wallGallery, 0.3], [MAT.wallPre, 0.18],
    [MAT.pedestalWhite, 0.5], [MAT.pedestalDark, 0.45], [MAT.woodDark, 0.3], [MAT.glass, 1.7], [MAT.darkGlass, 1.8]];
  for (const [m, v] of ENV_MATS) m.envMapIntensity = v;
  const accentMat = hex => std({ color: new THREE.Color(hex || "#d9b66d"), emissive: new THREE.Color(hex || "#d9b66d"), emissiveIntensity: 0.55, roughness: 0.5, metalness: 0.4 });

  /* ---------------- static geometry merging ----------------
     All fixed architecture is merged per material: a few dozen draw calls
     for walls/columns/trim instead of many hundreds of cube meshes. */
  const buckets = new Map(); // material -> geometry list
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
  function addGeo(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    let g = geo.index && geo.toNonIndexed ? geo.toNonIndexed() : geo;
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_v, _q, _s); g.applyMatrix4(_m);
    if (!buckets.has(mat)) buckets.set(mat, []);
    buckets.get(mat).push(g);
    return g;
  }
  function scaleUV(geo, su, sv) {
    const uv = geo.attributes && geo.attributes.uv;
    if (uv && uv.array) { for (let i = 0; i < uv.array.length; i += 2) { uv.array[i] *= su; uv.array[i + 1] *= sv; } }
    return geo;
  }
  const addBox = (mat, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) =>
    addGeo(mat, scaleUV(new THREE.BoxGeometry(w, h, d), Math.max(w, d) / 3.2, h / 3.2), x, y, z, rx, ry, rz);
  const addCyl = (mat, rt, rb, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) =>
    addGeo(mat, scaleUV(new THREE.CylinderGeometry(rt, rb, h, seg), 2, h / 3.2), x, y, z, rx, ry, rz);
  const addSphere = (mat, r, x, y, z, sx = 1, sy = 1, sz = 1) =>
    addGeo(mat, new THREE.SphereGeometry(r, 20, 14), x, y, z, 0, 0, 0, sx, sy, sz);
  const addCone = (mat, r, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) =>
    addGeo(mat, new THREE.ConeGeometry(r, h, seg), x, y, z, rx, ry, rz);
  const addTorus = (mat, r, tube, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) =>
    addGeo(mat, new THREE.TorusGeometry(r, tube, 10, 40, arc), x, y, z, rx, ry, rz);
  // local offset rotated by ry (plane facing dir = (sin ry, cos ry))
  const off = (x, z, ry, lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];

  function mergeBuckets() {
    for (const [mat, geos] of buckets) {
      let total = 0;
      for (const g of geos) total += g.attributes.position.count;
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
      let o = 0;
      for (const g of geos) {
        const n = g.attributes.position.count;
        pos.set(g.attributes.position.array, o * 3);
        if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
        o += n;
        if (g.dispose) g.dispose();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.name = "static-merged";
      group.add(mesh);
    }
    buckets.clear();
  }

  /* instanced collections */
  const inst = { books: [], balusters: [], sconces: [], rocks: [], chandelier: [] };
  function buildInstanced() {
    const mk = (list, geo, mat, shadow = false) => {
      if (!list.length) return null;
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((it, i) => {
        _e.set(it.rx || 0, it.ry || 0, it.rz || 0); _q.setFromEuler(_e);
        _v.set(it.x, it.y, it.z); _s.set(it.sx || 1, it.sy || 1, it.sz || 1);
        _m.compose(_v, _q, _s); im.setMatrixAt(i, _m);
        if (it.color && im.setColorAt) im.setColorAt(i, new THREE.Color(it.color));
      });
      im.castShadow = shadow; im.receiveShadow = true;
      if (im.instanceMatrix) im.instanceMatrix.needsUpdate = true;
      group.add(im); return im;
    };
    mk(inst.books, new THREE.BoxGeometry(0.055, 0.34, 0.24),
      std({ color: 0xffffff, roughness: 0.85 }));
    mk(inst.balusters, new THREE.CylinderGeometry(0.035, 0.05, 0.95, 8), MAT.brassDark);
    mk(inst.sconces, new THREE.SphereGeometry(0.11, 12, 10), MAT.emissiveWarm);
    mk(inst.rocks, new THREE.DodecahedronGeometry(0.5, 0), MAT.pedestalStone, true);
    mk(inst.chandelier, new THREE.SphereGeometry(0.09, 10, 8), MAT.emissiveWarm);
  }

  /* ---------------- interactables ---------------- */
  let uid = 0;
  function addInteractable(id, type, x, y, z, radius, dataObj, meshes = []) {
    const it = {
      id: id || (type + "-" + (++uid)), type,
      position: new THREE.Vector3(x, y, z), radius, data: dataObj || {},
    };
    for (const m of meshes) { m.userData.interactableId = it.id; m.userData.interactable = it; }
    if (meshes[0]) it.mesh = meshes[0];
    interactables.push(it);
    return it;
  }
  function reportData(r, hallId) {
    return {
      slug: r.slug || null, title_fa: r.title_fa, subtitle_fa: r.subtitle_fa || "",
      date_fa: r.date_fa || "", era: r.era, episode: r.episode, season: r.season,
      img: r.img, imageUrl: imgUrl(r.img), hall: hallId || ERA_TO_HALL[r.era] || null,
      status: r.slug ? "published" : "upcoming", comingSoon: !r.slug,
      link: r.slug ? baseUrl + r.slug + "/" : null,
    };
  }
  const eraOf = id => eras[id] || { id, fa: id, en: id, accent: "#d9b66d", range_fa: "", img: "" };

  /* ---------------- architectural builders ---------------- */
  const WALL_H = 7.2;
  function wall(x1, z1, x2, z2, mat, h = WALL_H, th = 0.55, collide = true) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const w = Math.max(Math.abs(x2 - x1), th), d = Math.max(Math.abs(z2 - z1), th);
    addBox(mat, w, h, d, cx, h / 2, cz);
    // skirting + cornice brass/dark trim
    addBox(MAT.brassDark, w === th ? th + 0.14 : w, 0.16, d === th ? th + 0.14 : d, cx, 0.08, cz);
    addBox(MAT.brassDark, w === th ? th + 0.18 : w, 0.22, d === th ? th + 0.18 : d, cx, h - 0.11, cz);
    if (collide) addCollider(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2);
  }
  function lintel(x1, z1, x2, z2, mat, y0 = 4.6, y1 = WALL_H, th = 0.55) {
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const w = Math.max(Math.abs(x2 - x1), th), d = Math.max(Math.abs(z2 - z1), th);
    addBox(mat, w, y1 - y0, d, cx, (y0 + y1) / 2, cz);
    addBox(MAT.brass, w === th ? th + 0.2 : w, 0.14, d === th ? th + 0.2 : d, cx, y0 + 0.07, cz);
  }
  function column(x, z, h = WALL_H, mat = MAT.stone, r = 0.42, capital = "classic") {
    addBox(mat, r * 2.7, 0.32, r * 2.7, x, 0.16, z);
    addCyl(MAT.brassDark, r * 1.28, r * 1.42, 0.24, 18, x, 0.44, z);
    addCyl(mat, r * 0.92, r * 1.08, h - 1.35, 20, x, 0.56 + (h - 1.35) / 2, z);
    // fluting suggestion: thin vertical ribs
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      addBox(mat, 0.07, h - 1.5, 0.07, x + Math.cos(a) * r * 1.02, h / 2, z + Math.sin(a) * r * 1.02, -a);
    }
    if (capital === "palm") {
      addCone(mat, r * 1.75, 0.85, 12, x, h - 0.62, z, Math.PI, 0, 0);
      addCyl(MAT.brass, r * 1.15, r * 1.15, 0.16, 18, x, h - 0.16, z);
    } else if (capital === "pointed") {
      addCone(mat, r * 1.5, 0.7, 4, x, h - 0.55, z, 0, Math.PI / 4, 0);
      addBox(mat, r * 2.5, 0.24, r * 2.5, x, h - 0.12, z);
    } else {
      addCyl(mat, r * 1.45, r * 0.95, 0.42, 18, x, h - 0.58, z);
      addBox(mat, r * 2.8, 0.26, r * 2.8, x, h - 0.13, z);
    }
    boxCollider(x, z, r * 1.35, r * 1.35);
  }
  function signPlane(fa, en, sub, accent, w, h, x, y, z, ry, bothSides = true) {
    const tex = signTex({ fa, en, sub, accent, w: 1024, h: Math.round(1024 * h / w) });
    const mat = std({ map: tex, color: tex ? 0xffffff : 0x2a2114, roughness: 0.55,
      emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: tex ? 0.88 : 0 });
    const meshes = [];
    const mk = (ryy, lz) => {
      const [px, pz] = off(x, z, ry, 0, lz);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(px, y, pz); m.rotation.y = ryy; group.add(m); meshes.push(m);
      // brass frame
      const fr = [[0, h / 2 + 0.05, w + 0.16, 0.1], [0, -h / 2 - 0.05, w + 0.16, 0.1],
                  [-w / 2 - 0.05, 0, 0.1, h + 0.16], [w / 2 + 0.05, 0, 0.1, h + 0.16]];
      for (const [lx, ly, fw, fh] of fr) {
        const [fx, fz] = off(x, z, ry, lx, lz * 0.4);
        addBox(MAT.brass, fw, fh, 0.09, fx, y + ly, fz, ry);
      }
    };
    mk(ry, 0.06);
    if (bothSides) mk(ry + Math.PI, -0.06);
    return meshes;
  }
  // Grand arched hall entrance: pillars, arch band, hanging sign.
  function hallEntrance(x, z, ry, width, hall, opts2 = {}) {
    const mat = opts2.mat || MAT.wallLobby, accent = hall.accent || "#d9b66d";
    for (const s of [-1, 1]) {
      const [px, pz] = off(x, z, ry, s * width / 2, 0);
      column(px, pz, 5.4, opts2.columnMat || MAT.stone, 0.46, opts2.capital || "classic");
    }
    // lintel beam + arch curve (half torus) + keystone
    const [bx, bz] = [x, z];
    addBox(mat, width + 2.2, 0.85, 0.8, bx, 5.82, bz, ry);
    addBox(MAT.brass, width + 2.3, 0.13, 0.86, bx, 5.36, bz, ry);
    addBox(MAT.brass, width + 2.3, 0.13, 0.86, bx, 6.28, bz, ry);
    // elliptical arch band in front of the lintel (torus arc, squashed vertically)
    const [ax, az] = off(x, z, ry, 0, 0.52);
    addGeo(MAT.brassDark, new THREE.TorusGeometry(width / 2, 0.17, 10, 44, Math.PI),
      ax, 5.32, az, 0, ry, 0, 1, 0.24, 1);
    const [kx, kz] = off(x, z, ry, 0, 0.55);
    addBox(MAT.brass, 0.55, 0.8, 0.42, kx, 5.32 + width * 0.12, kz, ry);
    const signW = Math.min(width + 1.4, 9.5);
    const meshes = signPlane(hall.fa, hall.en, hall.range || "", accent,
      signW, 1.85, x, 7.55, z, ry, true);
    addBox(MAT.ironDark, signW + 0.3, 2.1, 0.16, x, 7.55, z, ry);
    for (const s2 of [-1, 1]) {
      const [px2, pz2] = off(x, z, ry, s2 * (signW / 2 - 0.4), 0);
      addCyl(MAT.brassDark, 0.06, 0.06, 0.75, 8, px2, 6.55, pz2);
    }
    addInteractable("sign-" + hall.id, "sign", x, 2.3, z, 3.4, {
      fa: hall.fa, en: hall.en, title_fa: hall.fa, title_en: hall.en,
      range: hall.range || "", date_fa: hall.range || "", hall: hall.id, target: hall.id,
      note_fa: hall.note_fa || "", note_en: hall.note_en || "",
      img: hall.img || "", era: hall.era || "",
    }, meshes);
  }
  function glowDisc(x, z, r, opacity = 0.5, y = 0.03, color = 0xffd9a0) {
    if (!glowTex) return;
    // soft light pool: pull saturation toward warm stone, gentler opacity,
    // radial texture falloff blends the colour into the stone floor
    const poolCol = new THREE.Color(color).lerp(new THREE.Color(0xd8c8b0), 0.48);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2),
      new THREE.MeshBasicMaterial({ map: glowTex, color: poolCol, transparent: true, opacity: opacity * 0.58, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); glowGroup.add(m);
  }
  function lightShaft(x, y, z, ry, len = 2.6, rad = 1.05, color = 0xffd9a0) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 20, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.055,
        depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    const [px, pz] = off(x, z, ry, 0, 0.55);
    m.position.set(px, y, pz); m.rotation.x = 0.32; m.rotation.y = ry;
    shaftGroup.add(m);
  }
  // Framed exhibition panel: real image + title plaque + frame + picture light.
  function panel({ x, z, ry, y = 2.15, w = 3.1, img, title, sub, accent = "#d9b66d",
                   dataObj, type = "report", id, frameMat = MAT.woodDark, aspect = 1.6 }) {
    const h = w / aspect;
    const [bx, bz] = off(x, z, ry, 0, -0.09);
    addBox(frameMat, w + 0.34, h + 0.34, 0.14, bx, y, bz, ry);
    addBox(MAT.brass, w + 0.14, 0.09, 0.17, ...(() => { const [a, b] = off(x, z, ry, 0, -0.02); return [a, y + h / 2 + 0.1, b]; })(), ry);
    addBox(MAT.brass, w + 0.14, 0.09, 0.17, ...(() => { const [a, b] = off(x, z, ry, 0, -0.02); return [a, y - h / 2 - 0.1, b]; })(), ry);
    const [ix, iz] = off(x, z, ry, 0, 0.02);
    const imgMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), imageMat(img, 0.52));
    imgMesh.position.set(ix, y, iz); imgMesh.rotation.y = ry; group.add(imgMesh);
    // picture light bar + sconce glow
    const [lx, lz] = off(x, z, ry, 0, 0.34);
    addCyl(MAT.brass, 0.045, 0.045, w * 0.82, 10, lx, y + h / 2 + 0.34, lz, 0, ry, Math.PI / 2);
    inst.sconces.push({ x: lx, y: y + h / 2 + 0.34, z: lz, sx: 0.7, sy: 0.7, sz: 0.7 });
    lightShaft(x, y + h / 2 - 0.5, z, ry, 2.4, w * 0.42, new THREE.Color(accent));
    const meshes = [imgMesh];
    if (title) {
      const ptex = plaqueTex(title, sub || "", accent);
      const pmat = std({ map: ptex, color: ptex ? 0xffffff : 0x2a2114, roughness: 0.5,
        emissive: 0xffffff, emissiveMap: ptex, emissiveIntensity: ptex ? 0.6 : 0 });
      const pw = Math.min(w * 0.92, 3.3), ph = pw * 224 / 768;
      const [px, pz] = off(x, z, ry, 0, 0.05);
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), pmat);
      pm.position.set(px, y - h / 2 - 0.42, pz); pm.rotation.y = ry; group.add(pm);
      addBox(MAT.brassDark, pw + 0.12, ph + 0.12, 0.07, ...(() => { const [a, b] = off(x, z, ry, 0, -0.01); return [a, y - h / 2 - 0.42, b]; })(), ry);
      meshes.push(pm);
    }
    if (dataObj) addInteractable(id, type, x, 1.7, z, 3.3, dataObj, meshes);
    return imgMesh;
  }
  // Glass vitrine: pedestal, brass-edged glass case, image on a stand inside.
  function vitrine({ x, z, ry = 0, img, title, sub, accent = "#d9b66d", dataObj, id,
                     pedestalMat = MAT.pedestalDark, empty = false, big = false }) {
    const W = big ? 2.3 : 1.85, D = big ? 1.25 : 1.05, PH = 0.92, GH = big ? 1.5 : 1.28;
    const put = (mat, w, h, d, lx, ly, lz, ryy = 0) => {
      const [px, pz] = off(x, z, ry, lx, lz);
      addBox(mat, w, h, d, px, ly, pz, ry + ryy);
    };
    put(pedestalMat, W + 0.22, 0.16, D + 0.22, 0, 0.08, 0);            // plinth foot
    put(pedestalMat, W, PH, D, 0, PH / 2 + 0.14, 0);                    // pedestal body
    put(MAT.brassDark, W + 0.1, 0.09, D + 0.1, 0, PH + 0.18, 0);        // brass collar
    put(MAT.woodDark, W - 0.12, GH * 0.14, D - 0.12, 0, PH + 0.3, 0);   // inner deck
    // brass edge frame of the glass case (12 edges)
    const gy0 = PH + 0.22, gy1 = gy0 + GH, e = 0.045;
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      put(MAT.brass, e, GH, e, sx * (W / 2 - e / 2), (gy0 + gy1) / 2, sz * (D / 2 - e / 2));
    for (const yy of [gy0 + e / 2, gy1 - e / 2]) {
      put(MAT.brass, W, e, e, 0, yy, D / 2 - e / 2); put(MAT.brass, W, e, e, 0, yy, -D / 2 + e / 2);
      put(MAT.brass, e, e, D, W / 2 - e / 2, yy, 0); put(MAT.brass, e, e, D, -W / 2 + e / 2, yy, 0);
    }
    put(MAT.emissiveWarm, W * 0.7, 0.05, 0.09, 0, gy1 - 0.09, 0);       // case light strip
    const glass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, GH - 0.03, D - 0.04), MAT.glass);
    glass.position.set(x, (gy0 + gy1) / 2, z); glass.rotation.y = ry; group.add(glass);
    const meshes = [glass];
    if (img && !empty) {
      const iw = W * 0.78, ih = iw / 1.6;
      for (const s of [0, Math.PI]) { // readable from both sides
        const im = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), imageMat(img, 0.55));
        const [px, pz] = off(x, z, ry + s, 0, 0.03);
        im.position.set(px, gy0 + GH * 0.52, pz);
        im.rotation.set(-0.16, ry + s, 0, "YXZ");
        group.add(im); meshes.push(im);
      }
      put(MAT.brassDark, iw * 0.7, 0.05, 0.3, 0, gy0 + GH * 0.52 - ih / 2 - 0.04, 0); // stand ledge
    }
    if (title) { // pedestal plaque, facing ry
      const ptex = plaqueTex(title, sub || "", accent);
      const pmat = std({ map: ptex, color: ptex ? 0xffffff : 0x2a2114, roughness: 0.5,
        emissive: 0xffffff, emissiveMap: ptex, emissiveIntensity: ptex ? 0.62 : 0 });
      const [px, pz] = off(x, z, ry, 0, D / 2 + 0.045);
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.86, W * 0.86 * 224 / 768), pmat);
      pm.position.set(px, 0.62, pz); pm.rotation.y = ry; group.add(pm); meshes.push(pm);
    }
    glowDisc(x, z, Math.max(W, D) * 1.15, 0.34, 0.03, new THREE.Color(accent));
    const hx = Math.abs(Math.cos(ry)) * (W / 2 + 0.14) + Math.abs(Math.sin(ry)) * (D / 2 + 0.14);
    const hz = Math.abs(Math.sin(ry)) * (W / 2 + 0.14) + Math.abs(Math.cos(ry)) * (D / 2 + 0.14);
    boxCollider(x, z, hx, hz);
    if (dataObj) addInteractable(id, "artifact", x, 1.55, z, 3.0, dataObj, meshes);
    return glass;
  }
  function bench(x, z, ry = 0, mat = MAT.woodDark) {
    const put = (m, w, h, d, lx, ly, lz) => { const [px, pz] = off(x, z, ry, lx, lz); addBox(m, w, h, d, px, ly, pz, ry); };
    put(mat, 2.6, 0.14, 0.72, 0, 0.52, 0);
    put(MAT.brassDark, 2.7, 0.07, 0.8, 0, 0.42, 0);
    for (const s of [-1, 1]) put(MAT.ironDark, 0.16, 0.46, 0.62, s * 1.05, 0.23, 0);
    const hx = Math.abs(Math.cos(ry)) * 1.4 + Math.abs(Math.sin(ry)) * 0.45;
    const hz = Math.abs(Math.sin(ry)) * 1.4 + Math.abs(Math.cos(ry)) * 0.45;
    boxCollider(x, z, hx, hz);
  }
  function plinth(x, z, w = 1.4, h = 1.05, mat = MAT.pedestalDark, ry = 0) {
    addBox(mat, w + 0.24, 0.16, w + 0.24, x, 0.08, z, ry);
    addBox(mat, w, h, w, x, h / 2 + 0.14, z, ry);
    addBox(MAT.brassDark, w + 0.12, 0.09, w + 0.12, x, h + 0.18, z, ry);
    const hx = Math.abs(Math.cos(ry)) * (w / 2 + 0.16) + Math.abs(Math.sin(ry)) * (w / 2 + 0.16);
    boxCollider(x, z, hx, hx);
    return h + 0.23;
  }
  // Lift portal: framed glowing doorway, honest teleport to a hall spawn.
  function portal(x, z, ry, targetHall, fa, en, floor) {
    for (const s of [-1, 1]) {
      const [px, pz] = off(x, z, ry, s * 1.35, 0);
      column(px, pz, 4.4, MAT.stone, 0.34, "classic");
    }
    addBox(MAT.wallLobby, 3.9, 0.7, 0.7, x, 4.75, z, ry);
    addBox(MAT.brass, 4.0, 0.12, 0.76, x, 4.36, z, ry);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 4.25),
      new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffcf8a, transparent: true, opacity: 0.5,
        depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    const [gx, gz] = off(x, z, ry, 0, -0.12);
    glow.position.set(gx, 2.15, gz); glow.rotation.y = ry; group.add(glow);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 10, 44), MAT.emissiveWarm.clone());
    const [rx2, rz2] = off(x, z, ry, 0, 0.16);
    ring.position.set(rx2, 2.2, rz2); ring.rotation.y = ry; group.add(ring);
    animated.portals.push(ring);
    // floor pad
    const pad = new THREE.Mesh(new THREE.CircleGeometry(1.5, 36),
      std({ color: 0x2c2113, emissive: 0xd9b66d, emissiveIntensity: 0.35, roughness: 0.5 }));
    const [pdx, pdz] = off(x, z, ry, 0, 0.9);
    pad.rotation.x = -Math.PI / 2; pad.position.set(pdx, 0.035, pdz); group.add(pad);
    addTorus(MAT.brass, 1.5, 0.045, pdx, 0.05, pdz, Math.PI / 2, 0, 0);
    const meshes = signPlane(fa, en, floor ? "طبقه " + ["", "اول", "دوم", "سوم"][floor] + " · آسانسور" : "آسانسور",
      "#d9b66d", 4.6, 1.25, x, 5.85, z, ry, true);
    addBox(MAT.ironDark, 4.9, 1.5, 0.16, x, 5.85, z, ry);
    // side walls so the doorway reads as a lift cabin, collider behind glow
    for (const s of [-1, 1]) {
      const [px, pz] = off(x, z, ry, s * 1.35, -0.85);
      addBox(MAT.wallLobby, 0.4, 4.4, 1.7, px, 2.2, pz, ry);
    }
    const [bx2, bz2] = off(x, z, ry, 0, -1.65);
    addBox(MAT.wallLobby, 3.1, 4.4, 0.4, bx2, 2.2, bz2, ry);
    const hx = Math.abs(Math.cos(ry)) * 1.75 + Math.abs(Math.sin(ry)) * 1.05;
    const hz = Math.abs(Math.sin(ry)) * 1.75 + Math.abs(Math.cos(ry)) * 1.05;
    const [ccx, ccz] = off(x, z, ry, 0, -0.8);
    boxCollider(ccx, ccz, hx, hz);
    addInteractable("portal-" + targetHall + "-" + Math.round(x) + "-" + Math.round(z), "portal",
      pdx, 1.7, pdz, 2.9, {
        target: targetHall, hallId: targetHall, to: targetHall, floor,
        fa, en, title_fa: fa, title_en: en,
      }, [glow, ring, ...meshes]);
  }
  function waySign(x, z, ry, fa, en, targetHall, accent = "#d9b66d") {
    const meshes = signPlane(fa, en, "", accent, 3.4, 0.95, x, 3.1, z, ry, true);
    addCyl(MAT.brassDark, 0.035, 0.035, 1.6, 8, x, 4.35, z);
    addInteractable("way-" + targetHall + "-" + Math.round(x) + "-" + Math.round(z), "sign",
      x, 2.1, z, 3.0, { fa, en, title_fa: fa, title_en: en, target: targetHall, hall: targetHall }, meshes);
  }


  /* ---------------- colour / VFX systems ----------------
     Volumetric cones (additive, depthWrite off), per-hall luminous dust
     (Points), projection panels (procedural canvas motifs, labelled as
     light projections) and holograms (translucent wireframe + projector
     ring/beam, clearly a projection — never presented as an artifact).
     None of these add colliders or interactables. */
  function coneOfLight(x, y, z, color, rad = 2.2, len = 5.2, opacity = 0.07, tiltX = 0, tiltZ = 0) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    mat.userData.baseOpacity = opacity; animated.coneMats.push(mat); animated.coneCount = (animated.coneCount || 0) + 1;
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 24, 1, true), mat);
    m.position.set(x, y, z); m.rotation.set(tiltX, 0, tiltZ); m.renderOrder = 5;
    coneGroup.add(m); return m;
  }
  function dustField(cx, cz, w, d, color, count = 220, size = 0.06, opacity = 0.55, rise = 0, yMax = 6.4) {
    const pos = new Float32Array(count * 3), base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      base[i * 3] = cx + rr(-w / 2, w / 2); base[i * 3 + 1] = rr(0.35, yMax); base[i * 3 + 2] = cz + rr(-d / 2, d / 2);
    }
    pos.set(base);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true,
      opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.userData = { base, count, rise, phase: rng() * Math.PI * 2, cx, cz };
    particleGroup.add(pts); animated.particles.push(pts); return pts;
  }
  function projectionPanel(tex, w, h, x, y, z, ry, opacity = 0.92, additive = false) {
    if (!tex) return null;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity,
      depthWrite: false, side: THREE.FrontSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    mat.userData.baseOpacity = opacity; animated.projections.push(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 4; group.add(m); return m;
  }
  const projLabel = (ctx, w, h, fa) => {
    ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(240,248,255,.92)";
    fitFont(ctx, fa + " · نمایش نوری", "700", 34, FA_FONT, w - 80);
    ctx.fillText(fa + " · نمایش نوری", w / 2, h - 34);
    ctx.direction = "ltr"; ctx.fillStyle = "rgba(200,230,255,.75)";
    fitFont(ctx, "LIGHT PROJECTION", "600", 24, EN_FONT, w - 80);
    ctx.fillText("LIGHT PROJECTION", w / 2, h - 66);
  };
  // Ancient motif projection: cuneiform-like wedges + hieroglyph-like signs.
  const ancientProjTex = canvasTex(1024, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(18,42,110,.96)"); g.addColorStop(0.55, "rgba(16,84,110,.96)"); g.addColorStop(1, "rgba(24,110,104,.96)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(120,240,225,.8)"; ctx.lineWidth = 4; ctx.strokeRect(16, 16, w - 32, h - 32);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) { // wedge clusters
      const x = 70 + col * 62, y = 58 + row * 62;
      ctx.fillStyle = row % 2 ? "rgba(255,214,140,.9)" : "rgba(160,245,235,.9)";
      for (let k = 0; k < 3; k++) {
        ctx.save(); ctx.translate(x + (k % 2) * 20, y + k * 13); ctx.rotate((k - 1) * 0.5);
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(26, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
    for (let i = 0; i < 5; i++) { // sun discs, eyes, waves, ankh-like signs (motifs only)
      const x = 850, y = 62 + i * 56; ctx.strokeStyle = "rgba(255,214,140,.95)"; ctx.lineWidth = 4;
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke(); }
      else if (i % 3 === 1) { ctx.beginPath(); ctx.ellipse(x, y, 30, 14, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "rgba(255,214,140,.95)"; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(x, y - 12, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.lineTo(x, y + 26); ctx.moveTo(x - 15, y + 8); ctx.lineTo(x + 15, y + 8); ctx.stroke(); }
    }
    projLabel(ctx, w, h, "نقش‌مایه‌های باستانی");
  });
  // Cave-art motif projection (ochre hand/spiral/animal silhouettes, scenery).
  const caveProjTex = canvasTex(768, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62);
    g.addColorStop(0, "rgba(122,62,26,.95)"); g.addColorStop(1, "rgba(46,24,12,.97)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,176,102,.9)"; ctx.lineWidth = 5;
    for (const [cx, cy, r] of [[190, 170, 74], [560, 150, 54], [380, 300, 44]]) {
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5.2; a += 0.12) {
        const rr2 = r * a / (Math.PI * 5.2), x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2;
        a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      } ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,150,80,.85)"; // hand-like stencil motif
    ctx.beginPath(); ctx.ellipse(150, 360, 34, 44, 0.2, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(122 + i * 15, 312 - Math.abs(i - 2) * -6);
      ctx.rotate((i - 2) * 0.22); ctx.fillRect(-6, -52, 12, 56); ctx.restore(); }
    ctx.strokeStyle = "rgba(255,205,150,.9)"; ctx.lineWidth = 6; // bison-like outline motif
    ctx.beginPath(); ctx.moveTo(470, 360); ctx.quadraticCurveTo(540, 300, 620, 340);
    ctx.quadraticCurveTo(660, 360, 646, 392); ctx.lineTo(620, 392); ctx.lineTo(612, 432);
    ctx.moveTo(500, 392); ctx.lineTo(494, 432); ctx.moveTo(646, 352); ctx.quadraticCurveTo(678, 330, 672, 306); ctx.stroke();
    projLabel(ctx, w, h, "هنر غار");
  });
  // Stained-glass projection: ruby / sapphire / emerald / amber panes.
  const stainedTex = canvasTex(512, 768, (ctx, w, h) => {
    ctx.fillStyle = "#17121f"; ctx.fillRect(0, 0, w, h);
    const cols = ["#c22444", "#24449e", "#1e8a5a", "#e09a2e", "#6e2ea8", "#1e7a9e"];
    const arch = (x, y, aw, ah) => { ctx.beginPath(); ctx.moveTo(x, y + ah); ctx.lineTo(x, y + aw / 2);
      ctx.quadraticCurveTo(x + aw / 2, y - aw * 0.28, x + aw, y + aw / 2); ctx.lineTo(x + aw, y + ah); ctx.closePath(); };
    for (let c = 0; c < 3; c++) {
      const x = 42 + c * 150, aw = 128;
      ctx.save(); arch(x, 36, aw, h - 120); ctx.clip();
      for (let r2 = 0; r2 < 9; r2++) for (let k = 0; k < 2; k++) {
        ctx.fillStyle = cols[(r2 * 2 + k + c * 3) % cols.length];
        ctx.globalAlpha = 0.88; ctx.fillRect(x + k * aw / 2, 20 + r2 * 76, aw / 2, 76);
      }
      ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,240,200,.9)";
      ctx.beginPath(); ctx.arc(x + aw / 2, 210, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(10,8,14,.95)"; ctx.lineWidth = 7;
      for (let r2 = 0; r2 <= 9; r2++) { ctx.beginPath(); ctx.moveTo(x, 20 + r2 * 76); ctx.lineTo(x + aw, 20 + r2 * 76); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x + aw / 2, 0); ctx.lineTo(x + aw / 2, h); ctx.stroke();
      ctx.restore();
      arch(x, 36, aw, h - 120); ctx.strokeStyle = "rgba(230,210,170,.9)"; ctx.lineWidth = 6; ctx.stroke();
    }
    projLabel(ctx, w, h, "شیشه‌های رنگی");
  });
  // Sepia map projection: coast/contour lines + compass rose (motif only).
  const mapProjTex = canvasTex(1024, 640, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, "rgba(214,178,118,.96)"); g.addColorStop(1, "rgba(146,104,58,.97)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(110,72,36,.55)"; ctx.lineWidth = 2;
    for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(w * i / 8, 0); ctx.lineTo(w * i / 8, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, h * i / 8); ctx.lineTo(w, h * i / 8); ctx.stroke(); }
    ctx.strokeStyle = "rgba(84,50,22,.92)"; ctx.lineWidth = 5;
    for (const [cx, cy, r] of [[330, 300, 190], [700, 260, 140], [560, 430, 100]]) {
      for (let k = 0; k < 4; k++) { ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.14) {
          const wob = 1 + 0.16 * Math.sin(a * 3 + k) + 0.09 * Math.sin(a * 7 + cx);
          const x = cx + Math.cos(a) * r * (1 - k * 0.2) * wob, y = cy + Math.sin(a) * r * 0.68 * (1 - k * 0.2) * wob;
          a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        } ctx.stroke(); }
    }
    ctx.save(); ctx.translate(860, 140); ctx.fillStyle = "rgba(84,50,22,.95)";
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(84,50,22,.9)"; ctx.lineWidth = 4; ctx.strokeRect(18, 18, w - 36, h - 36);
    projLabel(ctx, w, h, "نقشه‌ی جهان");
  });
  // Hologram: translucent wireframe + solid ghost + projector ring and beam.
  function hologram(x, y, z, kind, color, scale = 1, floorY = 0) {
    const grp = new THREE.Group(); grp.position.set(x, y, z); holoGroup.add(grp);
    const wire = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true,
      opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const ghost = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.13,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const add = (geo, mat, ry = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat);
      m.rotation.set(rx, ry, 0); m.renderOrder = 6; grp.add(m); return m; };
    if (kind === "pyramid") {
      add(new THREE.ConeGeometry(1.05 * scale, 1.5 * scale, 4), ghost, Math.PI / 4);
      add(new THREE.ConeGeometry(1.05 * scale, 1.5 * scale, 4), wire, Math.PI / 4);
      add(new THREE.SphereGeometry(0.3 * scale, 18, 12), wire).position.y = 1.05 * scale;
    } else if (kind === "armillary") {
      add(new THREE.SphereGeometry(0.52 * scale, 22, 16), ghost);
      add(new THREE.SphereGeometry(0.52 * scale, 14, 10), wire);
      for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [0.7, 0.9], [-0.7, -0.9]]) {
        const ring = add(new THREE.TorusGeometry(1.02 * scale, 0.022 * scale, 8, 56), wire);
        ring.rotation.set(rx, ry, 0);
      }
    } else if (kind === "spire") {
      add(new THREE.ConeGeometry(0.72 * scale, 1.9 * scale, 6), ghost);
      add(new THREE.ConeGeometry(0.72 * scale, 1.9 * scale, 6), wire);
      add(new THREE.OctahedronGeometry(0.34 * scale), wire).position.y = 1.25 * scale;
    } else if (kind === "frame") {
      add(new THREE.BoxGeometry(1.5 * scale, 1.05 * scale, 0.08), ghost);
      add(new THREE.BoxGeometry(1.5 * scale, 1.05 * scale, 0.08), wire);
      add(new THREE.OctahedronGeometry(0.3 * scale), wire);
    } else { // orb / icosahedron
      add(new THREE.IcosahedronGeometry(0.85 * scale, 0), ghost);
      add(new THREE.IcosahedronGeometry(0.85 * scale, 1), wire);
      const ring = add(new THREE.TorusGeometry(1.18 * scale, 0.02 * scale, 8, 56), wire);
      ring.rotation.x = Math.PI / 2.4;
    }
    // projector: floor ring + rising beam cone (reads as a light display)
    const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85 * scale, 1.02 * scale, 44), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, floorY + 0.045, z); ring.renderOrder = 5; holoGroup.add(ring);
    const beamH = Math.max(0.6, y - floorY - 0.55 * scale);
    coneOfLight(x, floorY + beamH / 2, z, color, 0.95 * scale, beamH, 0.05, Math.PI, 0);
    glowDisc(x, z, 2.1 * scale, 0.4, floorY + 0.04, color);
    grp.userData = { baseY: y, phase: rng() * Math.PI * 2, speed: rr(0.25, 0.45) };
    animated.holograms.push(grp); return grp;
  }
  function flameCone(x, y, z, color, rad, len, phase) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.32,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 18, 1, true), mat);
    m.position.set(x, y, z); m.renderOrder = 6; m.userData.flame = true; coneGroup.add(m);
    animated.flames.push({ m, mat, baseY: y, phase }); return m;
  }
  // Artifact-view highlight (shown while an info panel is open).
  const highlight = new THREE.Group(); highlight.visible = false; group.add(highlight);
  const hlRingMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.9,
    depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const hlRing = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.45, 48), hlRingMat);
  hlRing.rotation.x = -Math.PI / 2; hlRing.position.y = 0.05; highlight.add(hlRing);
  const hlDisc = glowTex ? new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6),
    new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffd9a0, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending })) : null;
  if (hlDisc) { hlDisc.rotation.x = -Math.PI / 2; hlDisc.position.y = 0.04; highlight.add(hlDisc); }
  // Merge static additive VFX (glow discs / cones / panel shafts) into one
  // draw call each, baking colour+opacity into vertex RGBA. Animated flames
  // stay individual. This keeps mobile draw calls near the pre-VFX level.
  function mergeAdditive(grp, useGlowTex) {
    const meshes = grp.children.filter(c => c.isMesh && !c.userData.flame);
    if (!meshes.length) return;
    let total = 0;
    const parts = meshes.map(m => {
      m.updateMatrix();
      let g = m.geometry.index && m.geometry.toNonIndexed ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrix);
      total += g.attributes.position.count;
      return { g, color: m.material.color, opacity: m.material.opacity };
    });
    const pos = new Float32Array(total * 3), uv = new Float32Array(total * 2), col = new Float32Array(total * 4);
    let o = 0;
    for (const { g, color, opacity } of parts) {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      for (let i = 0; i < n; i++) {
        col[(o + i) * 4] = color.r; col[(o + i) * 4 + 1] = color.g;
        col[(o + i) * 4 + 2] = color.b; col[(o + i) * 4 + 3] = opacity;
      }
      o += n; if (g.dispose) g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const mat = new THREE.MeshBasicMaterial({ map: useGlowTex ? glowTex : null, vertexColors: true,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide, fog: false });
    const merged = new THREE.Mesh(geo, mat);
    merged.renderOrder = 5; merged.name = grp.name + "-merged";
    for (const m of meshes) grp.remove(m);
    grp.add(merged);
    return mat;
  }
  function setHighlight(x, z, color) {
    if (!isFinite(x) || !isFinite(z)) return;
    highlight.position.set(x, 0, z);
    if (color) { hlRingMat.color.set(color); if (hlDisc) hlDisc.material.color.set(color); }
    highlight.visible = true;
  }
  function clearHighlight() { highlight.visible = false; }

  /* ---------------- halls ---------------- */
  const paleo = eraOf("paleolithic"), neo = eraOf("neolithic"), bronze = eraOf("bronze");
  const HALLS = [
    { id: "entrance", fa: "ورودی", en: "Entrance", range: "", floor: 1, accent: "#2eb8a8",
      center: { x: 0, z: 36 }, spawn: { x: 0, z: 41, yaw: 0 },
      bounds: { minX: -14, maxX: 14, minZ: 26, maxZ: 46 },
      note_fa: "آغاز سفر در تاریخ بشر؛ از نخستین ابزار سنگی تا دنیای امروز.",
      note_en: "The journey through human history begins here." },
    { id: "lobby", fa: "تالار مرکزی", en: "Central Lobby", range: "", floor: 1, accent: "#d9b66d", palette: ["#ff7a2e","#2e6fd8","#7ec8e8","#c22444","#c97b3f","#7a5cff","#3fae6a"],
      center: { x: 0, z: 0 }, spawn: { x: 0, z: 10.5, yaw: 0 },
      bounds: { minX: -28, maxX: 28, minZ: -26, maxZ: 26 },
      note_fa: "کره‌ی زمین در مرکز موزه و ورودی همه‌ی تالارها پیرامون آن است.",
      note_en: "The globe stands at the centre, with every hall around it." },
    { id: "prehistory", fa: "پیشاتاریخ", en: "Prehistory", era: "paleolithic", floor: 1,
      range: paleo.range_fa + " · " + neo.range_fa, accent: "#ff7a2e", img: paleo.img,
      center: { x: -35.5, z: -33.5 }, spawn: { x: -23.5, z: -20.5, yaw: Math.PI / 4 },
      bounds: { minX: -52, maxX: -19, minZ: -50, maxZ: -17 },
      note_fa: "پارینه‌سنگی و نوسنگی: از نخستین ابزار سنگی تا نخستین روستاها.",
      note_en: "Paleolithic and Neolithic: from the first stone tools to the first villages." },
    { id: "ancient", fa: "تمدن‌های باستان", en: "Ancient Civilizations", era: "bronze", floor: 1,
      range: bronze.range_fa, accent: "#2e6fd8", img: bronze.img,
      center: { x: 0, z: -38 }, spawn: { x: 0, z: -28.5, yaw: 0 },
      bounds: { minX: -19, maxX: 19, minZ: -50, maxZ: -26 },
      note_fa: "عصر برنز و تمدن‌های باستان؛ گزارش‌های منتشرشده و قسمت‌های آینده.",
      note_en: "The Bronze Age and ancient civilizations: published reports and upcoming episodes." },
    { id: "classical", fa: eraOf("classical").fa, en: eraOf("classical").en, era: "classical", floor: 1,
      range: eraOf("classical").range_fa, accent: eraOf("classical").accent, img: eraOf("classical").img,
      center: { x: 35.5, z: -33.5 }, spawn: { x: 23.5, z: -20.5, yaw: -Math.PI / 4 },
      bounds: { minX: 19, maxX: 52, minZ: -50, maxZ: -17 },
      note_fa: "این تالار در دست آماده‌سازی است و به‌زودی گشایش می‌یابد.",
      note_en: "This hall is being prepared and will open soon." },
    { id: "medieval", fa: eraOf("medieval").fa, en: eraOf("medieval").en, era: "medieval", floor: 1,
      range: eraOf("medieval").range_fa, accent: eraOf("medieval").accent, img: eraOf("medieval").img,
      center: { x: -40, z: -1 }, spawn: { x: -30.5, z: 0, yaw: Math.PI / 2 },
      bounds: { minX: -52, maxX: -28, minZ: -17, maxZ: 15 },
      note_fa: "این تالار در دست آماده‌سازی است و به‌زودی گشایش می‌یابد.",
      note_en: "This hall is being prepared and will open soon." },
    { id: "modern", fa: eraOf("modern").fa, en: eraOf("modern").en, era: "modern", floor: 1,
      range: eraOf("modern").range_fa, accent: eraOf("modern").accent, img: eraOf("modern").img,
      center: { x: 40, z: -1 }, spawn: { x: 30.5, z: 0, yaw: -Math.PI / 2 },
      bounds: { minX: 28, maxX: 52, minZ: -17, maxZ: 15 },
      note_fa: "این تالار در دست آماده‌سازی است و به‌زودی گشایش می‌یابد.",
      note_en: "This hall is being prepared and will open soon." },
    { id: "contemporary", fa: eraOf("contemporary").fa, en: eraOf("contemporary").en, era: "contemporary", floor: 1,
      range: eraOf("contemporary").range_fa, accent: eraOf("contemporary").accent, img: eraOf("contemporary").img,
      center: { x: 35.5, z: 30.5 }, spawn: { x: 23.5, z: 19.5, yaw: -3 * Math.PI / 4 },
      bounds: { minX: 19, maxX: 52, minZ: 15, maxZ: 46 },
      note_fa: "این تالار در دست آماده‌سازی است و به‌زودی گشایش می‌یابد.",
      note_en: "This hall is being prepared and will open soon." },
    { id: "library", fa: "کتابخانه و آرشیو", en: "Library & Archive", floor: 2, accent: "#3fae6a",
      range: "", img: "images/feat-library.jpg",
      center: { x: -35.5, z: 30.5 }, spawn: { x: -23.5, z: 19.5, yaw: 3 * Math.PI / 4 },
      bounds: { minX: -52, maxX: -19, minZ: 15, maxZ: 46 },
      note_fa: "کتابخانه‌ی تاریخی موزه؛ منابع و گزارش‌های پژوهشی قسمت‌ها.",
      note_en: "The museum library: sources and research reports." },
    { id: "gallery", fa: "نگارخانه", en: "Gallery", floor: 3, accent: "#e8e2d4",
      range: "", img: "images/hero-museum.jpg",
      center: { x: 69, z: -1 }, spawn: { x: 60.5, z: 0, yaw: -Math.PI / 2 },
      bounds: { minX: 52, maxX: 86, minZ: -16, maxZ: 14 },
      note_fa: "نگارخانه‌ی تصاویر قسمت‌های منتشرشده و آینده‌ی سری.",
      note_en: "Gallery of images from published and upcoming episodes." },
  ];
  const HALL_ACCENT = { classical: "#7ec8e8", medieval: "#c22444", modern: "#c97b3f", contemporary: "#7a5cff" };
  for (const h of HALLS) if (HALL_ACCENT[h.id]) h.accent = HALL_ACCENT[h.id];
  const hallById = {}; for (const h of HALLS) hallById[h.id] = h;
  const bounds = { minX: -51.6, maxX: 85.6, minZ: -49.6, maxZ: 45.6 };

  /* ---------------- lights ---------------- */
  const hallLights = [];
  function buildLights() {
    group.add(new THREE.HemisphereLight(0xffe8c8, 0x2a3448, 1.42));
    group.add(new THREE.AmbientLight(0xe8dcc8, 0.68));
    const point = (x, y, z, color, intensity, dist, hallId, secondary = false) => {
      const L = new THREE.PointLight(color, intensity, dist, 1.85);
      L.position.set(x, y, z); group.add(L);
      hallLights.push({ L, base: intensity, hallId, secondary });
      return L;
    };
    point(0, 8.6, 0, 0xffd9a0, 390, 54, "lobby");
    point(0, 6.2, 36, 0xffd9a0, 215, 38, "entrance");
    // accent wash at every labeled hall entrance so portals read from the lobby
    for (const [x, z, hallId, col] of [[0,-21.5,"ancient",0x5a9eff],[-21.5,-16.5,"prehistory",0xff8a3e],
        [21.5,-16.5,"classical",0x9ed8f4],[-23.5,0,"medieval",0xe04a6e],[23.5,0,"modern",0xe09a5a],
        [-20,16.5,"library",0x6ed89a],[20,16.5,"contemporary",0x9a7aff],[0,23,"entrance",0x5ad8c8]])
      point(x, 5.4, z, col, 48, 19, hallId);
    point(-35, 6.0, -33, 0xff9a4e, 195, 40, "prehistory");
    point(0, 6.2, -38, 0x9ec8ff, 205, 42, "ancient");
    point(35, 6.2, -33, 0xbfe4ff, 190, 40, "classical");
    point(-40, 5.6, -1, 0xb47ae0, 155, 38, "medieval");
    point(40, 6.0, -1, 0xffc98a, 185, 40, "modern");
    point(35, 6.2, 30, 0x9a8aff, 180, 40, "contemporary");
    point(-35, 6.0, 30, 0xffe0a8, 180, 40, "library");
    point(72, 6.2, -1, 0xfff4e0, 215, 44, "gallery");
    // secondary colour layer per hall (multi-layer lighting, limited range)
    point(-35.5, 3.2, -42, 0xff6a26, 70, 24, "prehistory", true);
    point(-11, 4.4, -38, 0x2eb8a8, 66, 24, "ancient", true);
    point(35.5, 3.4, -44, 0x4a9ed8, 72, 26, "classical", true);
    point(-47, 4.2, -1, 0xc22444, 62, 24, "medieval", true);
    point(40, 3.6, -10.5, 0xc97b3f, 60, 22, "modern", true);
    point(44, 4.2, 36, 0x2ed8c4, 66, 24, "contemporary", true);
    point(-38, 3.0, 33.5, 0x3fae6a, 58, 22, "library", true);
    // one shadow-casting spot over the globe (economy turns it off)
    const spot = new THREE.SpotLight(0xffe0b0, 520, 34, 0.95, 0.65, 1.5);
    spot.position.set(0, 10.2, 6); spot.castShadow = true;
    if (spot.shadow && spot.shadow.mapSize) spot.shadow.mapSize.set(1024, 1024);
    spot.target.position.set(0, 0, 0); group.add(spot); group.add(spot.target);
    animated.spot = spot;
  }

  /* ---------------- floor / ceilings / shell ---------------- */
  function flatPlane(w, d, mat, x, y, z, ry = 0, receive = true) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z);
    m.receiveShadow = receive; group.add(m); return m;
  }
  function buildShell() {
    const floorTex = surfaceTex("floor", "#171310", ["#d9b66d", "#3a2f22", "#000000"]);
    if (floorTex) floorTex.repeat.set(26, 24);
    const floorMat = std({ map: floorTex, color: 0xd8ccb8, roughness: 0.18, metalness: 0.5, envMapIntensity: 0.85 });
    flatPlane(104.6, 96.6, floorMat, 0, 0, -2);                    // main building
    flatPlane(34.6, 30.6, floorMat, 72, 0, -1);                    // gallery wing
    flatPlane(7, 6.6, floorMat, 55, 0, 0);                         // gallery corridor
    // hall floor inlays: tint + accent border, distinct per hall
    for (const h of HALLS) {
      if (h.id === "lobby" || h.id === "entrance") continue;
      const b = h.bounds, w = b.maxX - b.minX - 1.2, d = b.maxZ - b.minZ - 1.2;
      const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
      const tint = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(h.accent), transparent: true, opacity: 0.065, depthWrite: false }));
      tint.rotation.x = -Math.PI / 2; tint.position.set(cx, 0.015, cz); group.add(tint);
      const am = accentMat(h.accent);
      addBox(am, w, 0.035, 0.14, cx, 0.02, cz - d / 2); addBox(am, w, 0.035, 0.14, cx, 0.02, cz + d / 2);
      addBox(am, 0.14, 0.035, d, cx - w / 2, 0.02, cz); addBox(am, 0.14, 0.035, d, cx + w / 2, 0.02, cz);
    }
    // ceilings (coffered in halls, dark over walkways, dome over lobby)
    const ceil = (w, d, x, z, mat = MAT.ceiling, y = WALL_H) => {
      const t = mat === MAT.ceiling && mat.map ? mat : mat;
      const m = flatPlane(w, d, t, x, y, z, 0, false);
      m.rotation.set(Math.PI / 2, 0, 0);
      return m;
    };
    const ceilTint = hex => { const m = MAT.ceiling.clone(); m.color = new THREE.Color(hex); return m; };
    ceil(33, 33, -35.5, -33.5, ceilTint(0xd8a878)); ceil(38, 24, 0, -38, ceilTint(0xa8c4e8));
    ceil(33, 33, 35.5, -33.5, ceilTint(0xdcecf4)); ceil(24, 32, -40, -1, ceilTint(0xb8a4cc));
    ceil(24, 32, 40, -1, ceilTint(0xe0c096)); ceil(33, 31, 35.5, 30.5, ceilTint(0xa4a8e0));
    ceil(33, 31, -35.5, 30.5, ceilTint(0xbcc49a)); ceil(28.6, 30.6, 72, -1, ceilTint(0xe4ded0)); ceil(7, 6.6, 55, 0, MAT.ceilingDark, 5.6);
    // high dark lid over walkways, with a square well over the lobby dome
    ceil(104.6, 30.4, 0, -34.8, MAT.ceilingDark, 10.6);
    ceil(104.6, 26.4, 0, 32.8, MAT.ceilingDark, 10.6);
    ceil(32.6, 39.6, -36, 0, MAT.ceilingDark, 10.6);
    ceil(32.6, 39.6, 36, 0, MAT.ceilingDark, 10.6);
    if (MAT.ceiling.map) MAT.ceiling.map.repeat.set(7, 7);
    // ceiling beams in halls (merged dark wood + brass edge)
    for (const h of HALLS) {
      if (["lobby", "entrance", "gallery"].includes(h.id)) continue;
      const b = h.bounds;
      for (let x = b.minX + 4; x < b.maxX - 2; x += 5.4)
        addBox(MAT.woodDark, 0.34, 0.42, b.maxZ - b.minZ - 0.6, x, WALL_H - 0.21, (b.minZ + b.maxZ) / 2);
    }
    /* exterior walls */
    const ext = MAT.wallLobby, EH = 10.6;
    wall(-52, -50, 52, -50, ext, EH, 0.7);
    wall(-52, -50, -52, 46, ext, EH, 0.7);
    wall(-52, 46, 52, 46, ext, EH, 0.7);
    wall(52, -50, 52, -3.2, ext, EH, 0.7);
    wall(52, 3.2, 52, 46, ext, EH, 0.7);
    lintel(52, -3.2, 52, 3.2, ext, 4.4, EH, 0.7);
    // gallery wing + corridor
    wall(58, -16, 86, -16, MAT.wallGallery, WALL_H, 0.7);
    wall(58, 14, 86, 14, MAT.wallGallery, WALL_H, 0.7);
    wall(86, -16, 86, 14, MAT.wallGallery, WALL_H, 0.7);
    wall(58, -16, 58, -3.2, MAT.wallGallery, WALL_H, 0.7);
    wall(58, 3.2, 58, 14, MAT.wallGallery, WALL_H, 0.7);
    lintel(58, -3.2, 58, 3.2, MAT.wallGallery, 4.4, WALL_H, 0.7);
    wall(52, -3.2, 58, -3.2, MAT.wallGallery, 5.6, 0.5);
    wall(52, 3.2, 58, 3.2, MAT.wallGallery, 5.6, 0.5);
    /* hall divider / front walls (doors between neighbours, wide lobby openings) */
    // ancient front (lobby side), opening x[-6,6]
    wall(-19, -26, -6, -26, MAT.wallAncient); wall(6, -26, 19, -26, MAT.wallAncient);
    lintel(-6, -26, 6, -26, MAT.wallAncient, 6.3, WALL_H);
    // prehistory / ancient divider, door z[-40,-36]
    wall(-19, -50, -19, -40, MAT.wallPre); wall(-19, -36, -19, -26, MAT.wallPre);
    lintel(-19, -40, -19, -36, MAT.wallPre);
    // classical / ancient divider, door z[-40,-36]
    wall(19, -50, 19, -40, MAT.wallClassical); wall(19, -36, 19, -26, MAT.wallClassical);
    lintel(19, -40, 19, -36, MAT.wallClassical);
    // prehistory south / medieval north, door x[-42,-38]; corner opening x[-34,-19]
    wall(-52, -17, -42, -17, MAT.wallPre); wall(-38, -17, -34, -17, MAT.wallPre);
    lintel(-42, -17, -38, -17, MAT.wallPre);
    // classical south / modern north, door x[38,42]; corner opening x[19,30]
    wall(30, -17, 38, -17, MAT.wallClassical); wall(42, -17, 52, -17, MAT.wallClassical);
    lintel(38, -17, 42, -17, MAT.wallClassical);
    // medieval front (lobby side), opening z[-5,5]
    wall(-28, -17, -28, -5, MAT.wallMedieval); wall(-28, 5, -28, 15, MAT.wallMedieval);
    lintel(-28, -5, -28, 5, MAT.wallMedieval, 6.3, WALL_H);
    // modern front, opening z[-5,5]
    wall(28, -17, 28, -5, MAT.wallModern); wall(28, 5, 28, 15, MAT.wallModern);
    lintel(28, -5, 28, 5, MAT.wallModern, 6.3, WALL_H);
    // medieval / library divider, door x[-42,-38]; library corner opening x[-30,-19] z[15,26]
    wall(-52, 15, -42, 15, MAT.wallLibrary); wall(-38, 15, -30, 15, MAT.wallLibrary);
    lintel(-42, 15, -38, 15, MAT.wallLibrary);
    wall(-19, 26, -19, 46, MAT.wallLibrary);
    // modern / contemporary divider, door x[38,42]; contemporary corner opening x[19,30] z[15,26]
    wall(30, 15, 38, 15, MAT.wallContemp); wall(42, 15, 52, 15, MAT.wallContemp);
    lintel(38, 15, 42, 15, MAT.wallContemp);
    wall(19, 26, 19, 46, MAT.wallContemp);
    // entrance side walls, open north arch to foyer
    wall(-14, 26, -14, 46, MAT.wallLobby); wall(14, 26, 14, 46, MAT.wallLobby);
    lintel(-14, 26, 14, 26, MAT.wallLobby, 6.3, WALL_H);
    /* wall sconces along walkways + hall walls (instanced emissive globes) */
    const sconceRow = (x1, z1, x2, z2, n, y = 3.6) => {
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1);
        inst.sconces.push({ x: x1 + (x2 - x1) * t, y, z: z1 + (z2 - z1) * t });
      }
    };
    sconceRow(-16, -25.4, 16, -25.4, 5); sconceRow(-27.4, -13, -27.4, 12, 4);
    sconceRow(27.4, -13, 27.4, 12, 4); sconceRow(-48, -49.4, 48, -49.4, 9);
    sconceRow(-51.4, -44, -51.4, 40, 9); sconceRow(51.4, -44, 51.4, 40, 9);
    sconceRow(62, -15.4, 82, -15.4, 5); sconceRow(62, 13.4, 82, 13.4, 5);
  }

  /* ---------------- lobby & entrance ---------------- */
  let globeGroup = null, globeRings = null, dust = null;
  function lamassu(x, z, flip) {
    // Winged-bull silhouette scenery flanking the ancient hall (mockup language).
    // Procedural stone figure, deliberately unlabeled — not an artifact.
    const top = plinth(x, z, 4.6, 0.55, MAT.stone);
    const pts = [[-1.95, 0], [-1.58, 0], [-1.52, 1.08], [-0.92, 1.14], [-0.86, 0], [-0.5, 0],
      [-0.44, 1.18], [0.68, 1.18], [0.74, 0], [1.1, 0], [1.16, 1.24], [1.46, 1.5], [1.5, 2.05],
      [1.86, 2.28], [1.84, 2.95], [1.5, 3.38], [1.08, 3.34], [0.98, 2.92], [0.55, 3.1],
      [-0.15, 3.78], [-1.05, 4.02], [-1.78, 3.82], [-1.3, 3.06], [-1.88, 2.66], [-2.02, 1.7]];
    const shape = new THREE.Shape();
    pts.forEach(([px, py], i) => i ? shape.lineTo(px, py) : shape.moveTo(px, py));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.85, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 });
    const mesh = new THREE.Mesh(geo, MAT.stone);
    mesh.position.set(x, top, z - 0.42); mesh.scale.x = flip ? -1 : 1;
    mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
    // beard block + crown + wing feather grooves (thin brass-dark lines)
    addBox(MAT.stone, 0.42, 0.95, 0.8, x + (flip ? -1.62 : 1.62), top + 2.35, z);
    addCyl(MAT.brassDark, 0.34, 0.4, 0.42, 12, x + (flip ? -1.42 : 1.42), top + 3.62, z);
    for (let i = 0; i < 4; i++)
      addBox(MAT.brassDark, 1.5 - i * 0.22, 0.05, 0.06, x + (flip ? 0.55 : -0.55), top + 3.35 - i * 0.3, z + 0.5, 0, 0, (flip ? -1 : 1) * 0.42);
    boxCollider(x, z, 2.45, 0.85);
    glowDisc(x, z + 1.6, 3.2, 0.4);
  }
  function buildLobby() {
    // floor medallion: brass rings + radial spokes around the globe
    for (const [r, tube, mat] of [[13.6, 0.09, MAT.brass], [11.8, 0.06, MAT.brassDark], [6.4, 0.07, MAT.brass], [3.4, 0.06, MAT.brassDark]])
      addTorus(mat, r, tube, 0, 0.045, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      addBox(MAT.brassDark, 7.2, 0.035, 0.13, Math.cos(a) * 10.1, 0.03, Math.sin(a) * 10.1, -a);
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(13.5, 56),
      std({ color: 0x1d1a24, roughness: 0.12, metalness: 0.6, envMapIntensity: 0.95 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.012; disc.receiveShadow = true; group.add(disc);
    glowDisc(0, 0, 9, 0.55, 0.04);

    /* globe centrepiece on a stepped pedestal */
    addCyl(MAT.stone, 3.1, 3.5, 0.42, 36, 0, 0.21, 0);
    addCyl(MAT.pedestalDark, 2.45, 2.85, 0.62, 36, 0, 0.73, 0);
    addTorus(MAT.brass, 2.5, 0.09, 0, 1.06, 0, Math.PI / 2, 0, 0);
    addCyl(MAT.brassDark, 0.34, 0.62, 1.55, 20, 0, 1.82, 0);
    globeGroup = new THREE.Group(); globeGroup.position.set(0, 4.95, 0);
    globeGroup.rotation.z = 0.41; group.add(globeGroup);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(2.42, 48, 32),
      std({ map: globeTex, color: 0xffffff, roughness: 0.38, metalness: 0.22,
        emissive: 0xffffff, emissiveMap: globeTex, emissiveIntensity: 0.52 }));
    sphere.castShadow = true; globeGroup.add(sphere);
    globeRings = new THREE.Group(); globeGroup.add(globeRings);
    const ringMats = [MAT.brass, MAT.turquoise, MAT.copper];
    [[0, 0], [0, Math.PI / 2], [Math.PI / 2.6, Math.PI / 5]].forEach(([rx, ry], ri) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.05, 10, 64), ringMats[ri]);
      ring.rotation.set(rx, ry, 0); globeRings.add(ring);
    });
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5.3, 10), MAT.brass);
    globeGroup.add(axis);
    animated.globe = sphere;
    boxCollider(0, 0, 3.05, 3.05);
    const gMeshes = signPlane("یه روز در گذشته", "A Day in the Past", "موزه‌ی سه‌بعدی تاریخ بشر",
      "#d9b66d", 4.2, 1.22, 0, 0.88, 3.62, 0, false);
    addBox(MAT.ironDark, 4.5, 1.42, 0.18, 0, 0.88, 3.5);
    boxCollider(0, 3.55, 2.5, 0.35);
    addInteractable("sign-lobby-globe", "sign", 0, 1.6, 4.6, 3.4, {
      fa: "یه روز در گذشته", en: "A Day in the Past", title_fa: "یه روز در گذشته",
      note_fa: hallById.lobby.note_fa, note_en: hallById.lobby.note_en, hall: "lobby",
      img: "images/hero-museum.jpg",
    }, gMeshes);

    /* column ring + balcony + bridges + dome + chandelier */
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      column(Math.cos(a) * 15.2, Math.sin(a) * 15.2, 10.4, MAT.stone, 0.52, "classic");
    }
    const balcony = new THREE.Mesh(new THREE.RingGeometry(16.1, 19.8, 64),
      std({ color: 0x453322, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }));
    balcony.rotation.x = -Math.PI / 2; balcony.position.y = 4.55; group.add(balcony);
    addGeo(MAT.woodDark, new THREE.CylinderGeometry(19.8, 19.8, 0.5, 64, 1, true), 0, 4.32, 0); // open fascia drum
    addTorus(MAT.brass, 16.15, 0.07, 0, 5.52, 0, Math.PI / 2, 0, 0);
    addTorus(MAT.brassDark, 16.15, 0.05, 0, 4.62, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 150; i++) {
      const a = i / 150 * Math.PI * 2;
      // gaps where the N/S bridges meet the balcony
      const nearBridge = Math.abs(Math.sin(a)) > 0.985;
      if (nearBridge) continue;
      inst.balusters.push({ x: Math.cos(a) * 16.15, y: 5.05, z: Math.sin(a) * 16.15 });
    }
    for (const s of [-1, 1]) { // bridges: balcony -> ancient arch (N), entrance arch (S)
      addBox(MAT.woodDark, 3.6, 0.28, 8.6, 0, 4.42, s * 21.6);
      addBox(MAT.brassDark, 3.8, 0.12, 8.6, 0, 4.24, s * 21.6);
      for (const sx of [-1, 1]) {
        addBox(MAT.brass, 0.09, 0.09, 8.6, sx * 1.72, 5.5, s * 21.6);
        for (let i = 0; i < 13; i++)
          inst.balusters.push({ x: sx * 1.72, y: 5.02, z: s * (17.8 + i * 0.64) });
      }
    }
    // dome with oculus + radial ribs
    const dome = new THREE.Mesh(new THREE.SphereGeometry(15.5, 48, 20, 0, Math.PI * 2, 0, 0.92),
      std({ map: surfaceTex("coffer", "#4a3822", []), color: 0xe6d0a2, roughness: 0.85, side: THREE.DoubleSide }));
    dome.scale.y = 0.42; dome.position.y = 8.1; group.add(dome);
    const domeRing = new THREE.Mesh(new THREE.RingGeometry(12.2, 20.4, 56),
      std({ color: 0x4a3a26, roughness: 0.9, side: THREE.DoubleSide }));
    domeRing.rotation.x = Math.PI / 2; domeRing.position.y = 10.55; group.add(domeRing);
    addGeo(MAT.wallLobby, new THREE.CylinderGeometry(12.35, 12.35, 1.9, 48, 1, true), 0, 11.15, 0);
    addTorus(MAT.brass, 12.4, 0.16, 0, 10.35, 0, Math.PI / 2, 0, 0);
    addTorus(MAT.emissiveWarm, 3.1, 0.13, 0, 13.9, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      addBox(MAT.brassDark, 11.6, 0.18, 0.3, Math.cos(a) * 8.2, 11.35, Math.sin(a) * 8.2, -a, 0, 0.3);
    }
    // chandelier ring over the globe
    addTorus(MAT.brass, 2.5, 0.09, 0, 8.15, 0, Math.PI / 2, 0, 0);
    addTorus(MAT.brassDark, 1.7, 0.07, 0, 8.75, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      inst.chandelier.push({ x: Math.cos(a) * 2.5, y: 8.32, z: Math.sin(a) * 2.5 });
      if (i % 6 === 0) addCyl(MAT.ironDark, 0.025, 0.025, 4.6, 6, Math.cos(a) * 1.9, 10.9, Math.sin(a) * 1.9, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
    }
    glowDisc(0, 0, 6.5, 0.5, 7.9);

    /* hall entrances around the lobby */
    hallEntrance(0, -26, 0, 12, hallById.ancient, { mat: MAT.wallAncient, capital: "palm" });
    hallEntrance(-26.5, -20.5, Math.PI / 4, 9, hallById.prehistory, { mat: MAT.wallPre, capital: "pointed", columnMat: MAT.pedestalStone });
    hallEntrance(26.5, -20.5, -Math.PI / 4, 9, hallById.classical, { mat: MAT.wallClassical, columnMat: MAT.marble });
    hallEntrance(-28, 0, Math.PI / 2, 10, hallById.medieval, { mat: MAT.wallMedieval, capital: "pointed" });
    hallEntrance(28, 0, -Math.PI / 2, 10, hallById.modern, { mat: MAT.wallModern, columnMat: MAT.woodDark });
    hallEntrance(-24.5, 20.5, 3 * Math.PI / 4, 9, hallById.library, { mat: MAT.wallLibrary, columnMat: MAT.woodDark });
    hallEntrance(24.5, 20.5, -3 * Math.PI / 4, 9, hallById.contemporary, { mat: MAT.wallContemp, columnMat: MAT.chrome });
    lamassu(-10.5, -23.6, false); lamassu(10.5, -23.6, true);
    // era-coloured entrance glows: the lobby previews every hall palette
    for (const [x, z, hallId] of [[0, -24.2, "ancient"], [-24.2, -18.6, "prehistory"], [24.2, -18.6, "classical"],
        [-26.2, 0, "medieval"], [26.2, 0, "modern"], [-22.4, 18.6, "library"], [22.4, 18.6, "contemporary"]]) {
      const col = new THREE.Color(hallById[hallId].accent);
      glowDisc(x, z, 5.4, 0.42, 0.035, col);
      coneOfLight(x, 5.6, z, col, 2.5, 5.6, 0.03);
    }
    coneOfLight(0, 8.4, 0, 0xffd9a0, 4.6, 7.6, 0.045); // dome shaft over the globe
    dustField(0, 0, 30, 30, 0x9ad8e8, 170, 0.05, 0.4, 0, 8.2);

    /* relief panels on lobby-facing walls (real site imagery) */
    panel({ x: -27.6, z: -11, ry: Math.PI / 2, w: 3.4, img: "images/banner-paleo.jpg", aspect: 2.5,
      title: paleo.fa, sub: paleo.range_fa, accent: paleo.accent, type: "sign", id: "relief-paleo",
      dataObj: { fa: paleo.fa, en: paleo.en, title_fa: paleo.fa, img: paleo.img, era: "paleolithic", hall: "prehistory", target: "prehistory", range: paleo.range_fa } });
    panel({ x: -27.6, z: 11, ry: Math.PI / 2, w: 3.4, img: "images/banner-neo.jpg", aspect: 2.5,
      title: neo.fa, sub: neo.range_fa, accent: neo.accent, type: "sign", id: "relief-neo",
      dataObj: { fa: neo.fa, en: neo.en, title_fa: neo.fa, img: neo.img, era: "neolithic", hall: "prehistory", target: "prehistory", range: neo.range_fa } });
    panel({ x: 27.6, z: -11, ry: -Math.PI / 2, w: 3.4, img: "images/banner-bronze.jpg", aspect: 2.5,
      title: bronze.fa, sub: bronze.range_fa, accent: bronze.accent, type: "sign", id: "relief-bronze",
      dataObj: { fa: bronze.fa, en: bronze.en, title_fa: bronze.fa, img: bronze.img, era: "bronze", hall: "ancient", target: "ancient", range: bronze.range_fa } });
    panel({ x: 27.6, z: 11, ry: -Math.PI / 2, w: 3.0, img: "images/feat-library.jpg", aspect: 1.5,
      title: "کتابخانه‌ی تاریخی", sub: "طبقه دوم", accent: "#d8c26f", type: "sign", id: "relief-library",
      dataObj: { fa: "کتابخانه و آرشیو", en: "Library & Archive", title_fa: "کتابخانه‌ی تاریخی", img: "images/feat-library.jpg", hall: "library", target: "library" } });

    /* lift portals (floor 2 library / floor 3 gallery) + map pedestal */
    portal(-17.5, 13.5, 2.23, "library", "کتابخانه و آرشیو", "Library & Archive", 2);
    portal(17.5, 13.5, -2.23, "gallery", "نگارخانه", "Gallery", 3);
    // angled museum map plaque south of the globe
    const mapTex = canvasTex(768, 640, (ctx, w, h) => {
      ctx.fillStyle = "#14100a"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#d9b66d"; ctx.lineWidth = 5; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillStyle = "#f4ead2"; fitFont(ctx, "نقشه‌ی موزه", "700", 64, FA_FONT, w - 120);
      ctx.fillText("نقشه‌ی موزه", w / 2, 86);
      ctx.direction = "ltr"; ctx.fillStyle = "#d9b66d";
      fitFont(ctx, "MUSEUM MAP", "600", 34, EN_FONT, w - 120); ctx.fillText("MUSEUM MAP", w / 2, 138);
      const cells = [
        ["پیشاتاریخ", 0, 0], ["تمدن‌های باستان", 1, 0], ["دوران کلاسیک", 2, 0],
        ["دوران میانه", 0, 1], ["تالار مرکزی", 1, 1], ["دوران جدید", 2, 1],
        ["کتابخانه", 0, 2], ["ورودی", 1, 2], ["دنیای معاصر", 2, 2],
      ];
      ctx.direction = "rtl";
      for (const [label, cx, cy] of cells) {
        const x = 70 + cx * 212, y = 185 + cy * 128;
        ctx.fillStyle = cx === 1 && cy === 1 ? "rgba(217,182,109,.35)" : "rgba(217,182,109,.10)";
        ctx.fillRect(x, y, 196, 108);
        ctx.strokeStyle = "rgba(217,182,109,.7)"; ctx.lineWidth = 2; ctx.strokeRect(x, y, 196, 108);
        ctx.fillStyle = "#f1e7d2"; fitFont(ctx, label, "700", 34, FA_FONT, 180);
        ctx.fillText(label, x + 98, y + 62);
      }
      ctx.fillStyle = "#c9b896"; fitFont(ctx, "نگارخانه: طبقه سوم · از تالار دوران جدید یا آسانسور", "400", 30, FA_FONT, w - 100);
      ctx.fillText("نگارخانه: طبقه سوم · از تالار دوران جدید یا آسانسور", w / 2, h - 44);
    });
    plinth(0, 7.6, 2.6, 0.85, MAT.pedestalDark);
    const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.08),
      std({ map: mapTex, color: mapTex ? 0xffffff : 0x2a2114, roughness: 0.5,
        emissive: 0xffffff, emissiveMap: mapTex, emissiveIntensity: mapTex ? 0.6 : 0 }));
    mapMesh.position.set(0, 1.85, 7.35); mapMesh.rotation.x = -0.42; group.add(mapMesh);
    addInteractable("sign-map", "sign", 0, 1.7, 8.6, 3.2, {
      fa: "نقشه‌ی موزه", en: "Museum Map", title_fa: "نقشه‌ی موزه", hall: "lobby",
      note_fa: "شش تالار دوره‌ها پیرامون تالار مرکزی‌اند؛ کتابخانه در طبقه دوم و نگارخانه در طبقه سوم است.",
      note_en: "Six era halls ring the central lobby; the library is on floor 2 and the gallery on floor 3.",
    }, [mapMesh]);
    bench(-8.5, 8.5, Math.PI / 4); bench(8.5, 8.5, -Math.PI / 4);
    bench(-8.5, -8.5, -Math.PI / 4); bench(8.5, -8.5, Math.PI / 4);

    /* dust motes in the lobby light (quality-gated) */
    const N = 420, posArr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * 17;
      posArr[i * 3] = Math.cos(a) * rad; posArr[i * 3 + 1] = rr(0.4, 8.6); posArr[i * 3 + 2] = Math.sin(a) * rad;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    dust = new THREE.Points(dg, new THREE.PointsMaterial({
      color: 0xffd9a0, size: 0.055, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending }));
    decor.add(dust);
  }
  function buildEntrance() {
    // runner carpet entrance -> foyer -> lobby
    flatPlane(4.4, 21, MAT.carpet, 0, 0.025, 35.5);
    addBox(MAT.brassDark, 0.14, 0.03, 21, -2.28, 0.03, 35.5);
    addBox(MAT.brassDark, 0.14, 0.03, 21, 2.28, 0.03, 35.5);
    for (const s of [-1, 1]) { // colonnade
      for (const z of [30, 36, 42]) column(s * 9.5, z, WALL_H, MAT.stone, 0.46, "classic");
      panel({ x: s * 13.6, z: 36, ry: s < 0 ? Math.PI / 2 : -Math.PI / 2, w: 4.4,
        img: s < 0 ? "images/hero-museum.jpg" : "images/feat-egypt.jpg", aspect: s < 0 ? 2.33 : 1.5,
        title: s < 0 ? "یه روز در گذشته" : "تمدن‌های باستانی", sub: s < 0 ? "موزه‌ی سه‌بعدی تاریخ بشر" : bronze.range_fa,
        accent: "#d9b66d", type: "sign", id: "entrance-relief-" + (s < 0 ? "west" : "east"),
        dataObj: { fa: s < 0 ? "یه روز در گذشته" : "تمدن‌های باستان", en: s < 0 ? "A Day in the Past" : "Ancient Civilizations",
          title_fa: s < 0 ? "یه روز در گذشته" : "تمدن‌های باستانی",
          img: s < 0 ? "images/hero-museum.jpg" : "images/feat-egypt.jpg", hall: "entrance" } });
    }
    // grand south doors (closed facade inside) + title band above
    for (const s of [-1, 1]) {
      addBox(MAT.woodDark, 3.1, 5.6, 0.35, s * 1.62, 2.8, 45.55);
      addBox(MAT.brass, 0.16, 5.0, 0.12, s * 0.35, 2.8, 45.32);
      for (let i = 0; i < 3; i++) addBox(MAT.brassDark, 2.5, 0.1, 0.1, s * 1.62, 1.3 + i * 1.6, 45.34);
    }
    addBox(MAT.stone, 8.6, 0.8, 0.7, 0, 6.05, 45.5);
    const meshes = signPlane("یه روز در گذشته", "A Day in the Past", "سفری شگفت‌انگیز به دل تاریخ بشر",
      "#d9b66d", 11, 2.5, 0, 7.6, 45.4, Math.PI, false);
    addBox(MAT.ironDark, 11.4, 2.85, 0.2, 0, 7.6, 45.62);
    addInteractable("sign-entrance", "sign", 0, 2.2, 43.5, 3.6, {
      fa: "یه روز در گذشته", en: "A Day in the Past", title_fa: "یه روز در گذشته",
      note_fa: hallById.entrance.note_fa, note_en: hallById.entrance.note_en,
      hall: "entrance", img: "images/hero-museum.jpg",
    }, meshes);
    // welcome desk + logo plaque
    addBox(MAT.woodDark, 5.6, 1.12, 1.15, -8.6, 0.56, 41.5);
    addBox(MAT.brass, 5.8, 0.09, 1.3, -8.6, 1.16, 41.5);
    boxCollider(-8.6, 41.5, 2.95, 0.72);
    panel({ x: 13.6, z: 42.5, ry: -Math.PI / 2, w: 2.6, img: "images/logo-watermark.png", aspect: 2.9,
      title: "یه روز در گذشته", sub: "@yekrooz.dar.gozashteh", accent: "#d9b66d", type: "sign", id: "sign-logo",
      dataObj: { fa: "یه روز در گذشته", en: "A Day in the Past", title_fa: "یه روز در گذشته",
        img: "images/logo-watermark.png", hall: "entrance",
        note_fa: "اینستاگرام: @yekrooz.dar.gozashteh", note_en: "Instagram: @yekrooz.dar.gozashteh" } });
    waySign(5.6, 24.5, Math.PI, "تالار مرکزی", "Central Lobby", "lobby"); // off-axis: keeps entrance->globe sightline clear
    glowDisc(0, 36, 7, 0.45);
    coneOfLight(-6, 5.4, 36, 0x2eb8a8, 2.6, 6.2, 0.05, 0, 0.16);
    coneOfLight(6, 5.4, 36, 0xffb066, 2.6, 6.2, 0.055, 0, -0.16);
    coneOfLight(0, 5.8, 30, 0x7a5cff, 2.2, 6.4, 0.04);
    dustField(0, 36, 20, 16, 0xffd9a0, 130, 0.055, 0.5, 0, 6.2);
  }

  /* ---------------- era halls ---------------- */
  const repBySlug = {}; for (const r of reports) repBySlug[r.slug] = r;
  const upByEra = era => upcoming.filter(u => u.era === era);
  function comingSoonSign(x, z, ry, era, hallId) {
    const e = eraOf(era);
    const meshes = signPlane("به‌زودی", "Coming Soon", e.fa + " · " + e.range_fa, e.accent,
      6.4, 2.0, x, 4.55, z, ry, false);
    addBox(MAT.ironDark, 6.7, 2.3, 0.18, ...(() => { const [a, b] = off(x, z, ry, 0, -0.14); return [a, 4.55, b]; })(), ry);
    for (const s of [-1, 1]) {
      const [px, pz] = off(x, z, ry, s * 2.85, -0.14);
      addCyl(MAT.ironDark, 0.09, 0.11, 3.6, 10, px, 1.8, pz);
      addCyl(MAT.brassDark, 0.3, 0.36, 0.18, 14, px, 0.09, pz);
      boxCollider(px, pz, 0.34, 0.34);
    }
    addInteractable("soon-" + hallId, "sign", x, 2.2, z, 3.6, {
      fa: "به‌زودی", en: "Coming Soon", title_fa: e.fa, title_en: e.en,
      era, hall: hallId, img: e.img, range: e.range_fa, date_fa: e.range_fa,
      note_fa: "این تالار در دست آماده‌سازی است؛ قسمت‌های این دوره هنوز منتشر نشده‌اند.",
      note_en: "This hall is being prepared; episodes of this era are not published yet.",
    }, meshes);
  }
  function eraVitrine(x, z, ry, era, hallId, pedestalMat, big = false) {
    const e = eraOf(era);
    vitrine({ x, z, ry, img: e.img, title: e.fa, sub: "به‌زودی · " + e.range_fa, accent: e.accent,
      pedestalMat, big, id: "era-vitrine-" + hallId,
      dataObj: { fa: e.fa, en: e.en, title_fa: e.fa, title_en: e.en, era, hall: hallId,
        img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true,
        note_fa: "تصویر دوره؛ قسمت‌های این دوره هنوز منتشر نشده‌اند و این تالار به‌زودی گشایش می‌یابد.",
        note_en: "Era artwork; episodes of this era are not published yet." } });
  }
  function emptyVitrines(list, era, hallId, pedestalMat) {
    const e = eraOf(era);
    list.forEach(([x, z, ry], i) => {
      vitrine({ x, z, ry, img: null, empty: true, title: "به‌زودی", sub: e.fa, accent: e.accent,
        pedestalMat, id: "empty-" + hallId + "-" + i,
        dataObj: { fa: "به‌زودی", en: "Coming Soon", title_fa: e.fa, title_en: e.en, era, hall: hallId,
          img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true,
          note_fa: "ویترین آماده‌ی نمایش است؛ محتوای این دوره هنوز منتشر نشده است.",
          note_en: "This case awaits exhibits; this era is not published yet." } });
    });
  }

  function buildPrehistory() {
    const hall = hallById.prehistory, accent = paleo.accent;
    // rough rock clusters + stalactites: cave-like stone hall
    for (let i = 0; i < 26; i++) {
      const alongNorth = rng() < 0.55;
      inst.rocks.push({
        x: alongNorth ? rr(-50, -21) : rr(-50.8, -49.6),
        y: rr(0.1, 0.5), z: alongNorth ? rr(-49.2, -48.2) : rr(-47, -20),
        ry: rng() * Math.PI, sx: rr(0.7, 1.9), sy: rr(0.6, 1.6), sz: rr(0.7, 1.6) });
    }
    for (let i = 0; i < 18; i++)
      addCone(MAT.pedestalStone, rr(0.22, 0.5), rr(1.1, 2.4), 7, rr(-50, -21), WALL_H - rr(0.5, 1.1), rr(-48, -20), Math.PI, 0, 0);
    // report panels: north wall (intro + ep1-5), west wall (ep6-9), east divider (neolithic ep1)
    const north = ["paleo-intro", "paleo-ep1", "paleo-ep2", "paleo-ep3", "paleo-ep4", "paleo-ep5"];
    north.forEach((slug, i) => {
      const r = repBySlug[slug]; if (!r) return;
      panel({ x: -46.5 + i * 4.6, z: -49.55, ry: 0, w: 3.5, img: r.img, title: r.title_fa,
        sub: (r.episode === "مقدمه" ? "مقدمه" : "قسمت " + r.episode) + " · " + r.date_fa,
        accent, id: "report-" + slug, dataObj: reportData(r, "prehistory") });
    });
    ["paleo-ep6", "paleo-ep7", "paleo-ep8", "paleo-ep9"].forEach((slug, i) => {
      const r = repBySlug[slug]; if (!r) return;
      panel({ x: -51.55, z: -43.5 + i * 4.9, ry: Math.PI / 2, w: 3.5, img: r.img, title: r.title_fa,
        sub: "قسمت " + r.episode + " · " + r.date_fa, accent, id: "report-" + slug,
        dataObj: reportData(r, "prehistory") });
    });
    const neoRep = repBySlug["neolithic-ep1"];
    if (neoRep) panel({ x: -19.55, z: -31, ry: -Math.PI / 2, w: 3.8, img: neoRep.img, title: neoRep.title_fa,
      sub: "نوسنگی · قسمت " + neoRep.episode + " · " + neoRep.date_fa, accent: neo.accent,
      id: "report-neolithic-ep1", dataObj: reportData(neoRep, "prehistory") });
    // banners high on the walls
    panel({ x: -35.5, z: -49.6, ry: 0, y: 5.55, w: 8, img: "images/banner-paleo.jpg", aspect: 2.5,
      title: null, accent, dataObj: null });
    panel({ x: -51.6, z: -24, ry: Math.PI / 2, y: 5.5, w: 6.5, img: "images/banner-neo.jpg", aspect: 2.5,
      title: null, accent: neo.accent, dataObj: null });
    // vitrines with real card images around a fire pit
    const vit = [["paleo-intro", -44, -38.5], ["paleo-ep2", -35.5, -38.5], ["paleo-ep3", -27, -38.5],
                 ["paleo-ep5", -44, -27.5], ["paleo-ep7", -35.5, -27.5], ["neolithic-ep1", -27, -27.5]];
    for (const [slug, x, z] of vit) {
      const r = repBySlug[slug]; if (!r) continue;
      vitrine({ x, z, ry: 0, img: r.img, title: r.title_fa,
        sub: (r.episode === "مقدمه" ? "مقدمه" : "قسمت " + r.episode) + " · " + r.date_fa,
        accent: r.era === "neolithic" ? neo.accent : accent, pedestalMat: MAT.pedestalStone, big: true,
        id: "vitrine-" + slug, dataObj: reportData(r, "prehistory") });
    }
    // fire pit: stone ring, emissive coals, flickering light (scenery)
    const fx = -35.5, fz = -33;
    addCyl(MAT.ironDark, 1.35, 1.55, 0.34, 24, fx, 0.17, fz);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2;
      inst.rocks.push({ x: fx + Math.cos(a) * 1.45, y: 0.32, z: fz + Math.sin(a) * 1.45,
        ry: rng() * 3, sx: rr(0.55, 0.85), sy: rr(0.45, 0.7), sz: rr(0.55, 0.85) });
    }
    for (let i = 0; i < 9; i++)
      addSphere(MAT.coal, rr(0.14, 0.3), fx + rr(-0.75, 0.75), 0.42, fz + rr(-0.75, 0.75), 1, 0.62, 1);
    for (let i = 0; i < 4; i++)
      addCyl(MAT.woodDark, 0.07, 0.09, 1.5, 7, fx, 0.5, fz, Math.PI / 2.25, i * Math.PI / 4, 0);
    const fire = new THREE.PointLight(0xff7a2e, 34, 17, 1.9);
    fire.position.set(fx, 1.25, fz); group.add(fire);
    animated.flicker.push({ L: fire, base: 34 });
    glowDisc(fx, fz, 4.2, 0.65);
    boxCollider(fx, fz, 1.75, 1.75);
    bench(-35.5, -22.5, 0, MAT.pedestalStone);
    waySign(-21.5, -38, -Math.PI / 2, "تمدن‌های باستان", "Ancient Civilizations", "ancient", bronze.accent);
    waySign(-40, -19.5, Math.PI, "دوران میانه", "Middle Ages", "medieval", eraOf("medieval").accent);
    // ember / ochre / rust VFX: living firelight, rising ash, cave-art projection
    flameCone(fx, 1.25, fz, 0xff7a26, 0.85, 1.9, 0);
    flameCone(fx + 0.3, 1.05, fz - 0.25, 0xffb03e, 0.55, 1.45, 2.1);
    flameCone(fx - 0.32, 0.95, fz + 0.28, 0xe04a1e, 0.48, 1.25, 4.2);
    coneOfLight(fx, 4.6, fz, 0xff8a3e, 3.4, 5.6, 0.06, Math.PI, 0); // warm cave glow rising
    coneOfLight(-44, 5.6, -44, 0xd87a3a, 2.8, 6.4, 0.045, 0.14, 0.1);
    coneOfLight(-27, 5.6, -44, 0xb85a2e, 2.8, 6.4, 0.045, 0.14, -0.1);
    dustField(-35.5, -33.5, 27, 27, 0xffa050, 300, 0.07, 0.65, 0.55, 6.6); // embers + ash
    dustField(-35.5, -40, 24, 14, 0x9a8a7a, 140, 0.09, 0.3, 0.3, 6.8);     // smoke haze
    projectionPanel(caveProjTex, 6.4, 4.27, -19.5, 3.9, -40.5, -Math.PI / 2, 0.94);
    glowDisc(-35.5, -33.5, 11, 0.34, 0.03, 0xff7a2e);
  }

  function buildAncient() {
    const accent = bronze.accent;
    // stepped ziggurat silhouette (scenery) centre-north, obelisks by the door
    const zx = 0, zz = -44.5;
    for (let i = 0; i < 4; i++) {
      const s = 9.5 - i * 2.1;
      addBox(MAT.wallAncient, s, 0.95, s * 0.72, zx, 0.48 + i * 0.95, zz);
      addBox(MAT.brassDark, s + 0.16, 0.1, s * 0.72 + 0.16, zx, 0.95 + i * 0.95, zz);
      addBox(i % 2 ? MAT.turquoise : MAT.lapis, s * 0.92, 0.14, 0.08, zx, 0.62 + i * 0.95, zz + s * 0.36 + 0.05);
    }
    addBox(MAT.woodDark, 2.2, 1.25, 1.7, zx, 4.42, zz);
    addCone(MAT.brassDark, 1.65, 0.8, 4, zx, 5.45, zz, 0, Math.PI / 4, 0);
    for (let i = 0; i < 7; i++) addBox(MAT.stone, 1.7, 0.24, 0.62, zx, 0.14 + i * 0.52, zz + 3.6 - i * 0.42);
    boxCollider(zx, zz, 4.95, 3.6);
    for (const s of [-1, 1]) {
      plinth(s * 10.5, -29.5, 1.15, 0.7, MAT.stone);
      addBox(MAT.wallAncient, 0.72, 3.9, 0.72, s * 10.5, 2.85, -29.5);
      addCone(MAT.brass, 0.62, 0.85, 4, s * 10.5, 5.2, -29.5, 0, Math.PI / 4, 0);
      addSphere(MAT.turquoise, 0.2, s * 10.5, 5.78, -29.5);
      column(s * 15.5, -33, WALL_H, MAT.wallAncient, 0.44, "palm");
      column(s * 15.5, -43, WALL_H, MAT.wallAncient, 0.44, "palm");
    }
    // the two published bronze reports, large on the north wall flanking the ziggurat
    for (const [slug, x] of [["three-kings", -11.5], ["hatshepsut", 11.5]]) {
      const r = repBySlug[slug]; if (!r) continue;
      panel({ x, z: -49.55, ry: 0, y: 2.6, w: 6.4, img: r.img, title: r.title_fa,
        sub: "قسمت " + r.episode + " · " + r.date_fa, accent, id: "report-" + slug,
        dataObj: reportData(r, "ancient"), aspect: slug === "hatshepsut" ? 1.5 : 1.6 });
      vitrine({ x: x * 0.62, z: -34.5, ry: 0, img: r.img, title: r.title_fa,
        sub: "قسمت " + r.episode + " · " + r.date_fa, accent, pedestalMat: MAT.woodDark, big: true,
        id: "vitrine-" + slug, dataObj: reportData(r, "ancient") });
    }
    panel({ x: 0, z: -49.6, ry: 0, y: 5.5, w: 8.5, img: "images/banner-bronze.jpg", aspect: 2.5,
      title: null, accent, dataObj: null });
    // upcoming bronze episodes: real titles/images, honestly labeled به‌زودی
    const ups = upByEra("bronze");
    const spots = [
      ...[-44, -39.2, -34.4, -29.6].map(z => ({ x: -18.55, z, ry: Math.PI / 2 })),
      ...[-44, -39.2, -34.4, -29.6].map(z => ({ x: 18.55, z, ry: -Math.PI / 2 })),
      { x: -12.5, z: -26.55, ry: Math.PI }, { x: 12.5, z: -26.55, ry: Math.PI },
    ];
    ups.slice(0, spots.length).forEach((u, i) => {
      const s = spots[i];
      panel({ x: s.x, z: s.z, ry: s.ry, w: 3.3, img: u.img, title: u.title_fa,
        sub: "به‌زودی · قسمت " + u.episode + " · " + u.date_fa, accent,
        id: "upcoming-bronze-" + u.episode, type: "artifact", dataObj: reportData(u, "ancient") });
    });
    ups.slice(spots.length, spots.length + 4).forEach((u, i) => {
      const x = [-13.5, -4.5, 4.5, 13.5][i];
      vitrine({ x, z: -38.5, ry: 0, img: u.img, title: u.title_fa,
        sub: "به‌زودی · قسمت " + u.episode, accent, pedestalMat: MAT.pedestalDark,
        id: "upcoming-vitrine-bronze-" + u.episode, dataObj: reportData(u, "ancient") });
    });
    bench(0, -30.5, 0);
    // lapis + turquoise + sandstone + copper VFX
    projectionPanel(ancientProjTex, 9.5, 3.56, -11.5, 5.35, -26.45, Math.PI, 0.95);
    projectionPanel(ancientProjTex, 9.5, 3.56, 11.5, 5.35, -26.45, Math.PI, 0.95);
    for (const gx of [-9, 0, 9]) coneOfLight(gx, 5.2, -38, gx === 0 ? 0xffe0b0 : 0x7ec8ff, 2.7, 6.8, 0.06, 0.18, gx * 0.012);
    coneOfLight(-15.5, 5.4, -38, 0x2eb8a8, 2.2, 6.4, 0.05, 0, 0.14);
    coneOfLight(15.5, 5.4, -38, 0x2e6fd8, 2.2, 6.4, 0.05, 0, -0.14);
    dustField(0, -38, 32, 20, 0x8ec8ff, 260, 0.06, 0.55, 0.12, 6.6);
    hologram(0, 3.35, -34.5, "pyramid", 0x4a9eff, 1.05);
    glowDisc(0, -38, 12, 0.3, 0.03, 0x2e6fd8);
    waySign(-16.5, -38, Math.PI / 2, "پیشاتاریخ", "Prehistory", "prehistory", paleo.accent);
    waySign(16.5, -38, -Math.PI / 2, "دوران کلاسیک", "Classical Age", "classical", eraOf("classical").accent);
  }

  function buildClassical() {
    const e = eraOf("classical");
    // marble colonnade + pediment over a raised dais, blue-grey light
    for (const x of [26, 32, 38, 44]) column(x, -45.5, WALL_H, MAT.marble, 0.46, "classic");
    addBox(MAT.marble, 26, 0.55, 1.1, 35, 6.42, -45.5);
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-13, 0); pedShape.lineTo(13, 0); pedShape.lineTo(0, 0.62); pedShape.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 0.9, bevelEnabled: false }), MAT.marble);
    ped.position.set(35, 6.58, -45.95); group.add(ped);
    addBox(MAT.marble, 24, 0.36, 7, 35.5, 0.18, -43.5);
    boxCollider(35.5, -46.2, 12.2, 1.6);
    // draped statue silhouettes on plinths (scenery, unlabeled)
    for (const x of [28.5, 42.5]) {
      const top = plinth(x, -41.5, 1.5, 1.0, MAT.marble);
      const pts = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.62 - 0.34 * t + 0.1 * Math.sin(t * 5), t * 2.15)); }
      const robe = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), MAT.marble);
      robe.position.set(x, top, -41.5); robe.castShadow = true; group.add(robe);
      addSphere(MAT.marble, 0.31, x, top + 2.52, -41.5);
      addCyl(MAT.marble, 0.11, 0.13, 1.15, 10, x + 0.52, top + 1.72, -41.5, 0, 0, 0.85);
      glowDisc(x, -39.6, 2.6, 0.4);
    }
    panel({ x: 35.5, z: -49.55, ry: 0, y: 3.1, w: 5.2, img: e.img, aspect: 512 / 295,
      title: e.fa, sub: e.range_fa, accent: e.accent, frameMat: MAT.marble, type: "sign",
      id: "era-panel-classical",
      dataObj: { fa: e.fa, en: e.en, title_fa: e.fa, era: "classical", hall: "classical", img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true } });
    comingSoonSign(35.5, -38.5, 0, "classical", "classical");
    eraVitrine(35.5, -33, 0, "classical", "classical", MAT.pedestalWhite, true);
    emptyVitrines([[27, -33, 0], [44, -33, 0], [27, -26.5, 0], [44, -26.5, 0]], "classical", "classical", MAT.pedestalWhite);
    bench(35.5, -28.5, 0, MAT.marble);
    // marble white + Aegean blue: bright shafts through the colonnade
    for (const cx2 of [26, 32, 38, 44])
      coneOfLight(cx2, 4.9, -43.6, 0xd8f0ff, 1.9, 7.4, 0.085, 0.42, 0);
    coneOfLight(35.5, 5.4, -33, 0x9ed8f4, 3.4, 6.6, 0.055);
    addBox(MAT.turquoise, 24, 0.09, 0.12, 35.5, 0.38, -40.05); // Aegean inlay on the dais edge
    dustField(35.5, -35, 28, 26, 0xcfeaff, 240, 0.055, 0.55, 0.08, 6.6);
    hologram(35.5, 3.7, -33, "orb", 0x9ed8f4, 0.95);
    glowDisc(35.5, -36, 12, 0.32, 0.03, 0x4a9ed8);
    waySign(40, -19.5, Math.PI, "دوران جدید", "Modern Age", "modern", eraOf("modern").accent);
  }

  function buildMedieval() {
    const e = eraOf("medieval");
    // pointed-arch ribs across the ceiling + plain banners + candle sconces
    for (const z of [-12, -6, 0, 6, 12]) {
      addGeo(MAT.wallMedieval, new THREE.TorusGeometry(11.6, 0.34, 10, 40, Math.PI), -40, 3.4, z, 0, 0, 0, 1, 0.32, 1);
      addBox(MAT.brassDark, 0.5, 0.9, 0.5, -40, 6.95, z);
    }
    for (const [x, z] of [[-50.5, -12], [-50.5, 10], [-29.5, -12], [-29.5, 10]])
      column(x, z, 6.4, MAT.wallMedieval, 0.5, "pointed");
    const bannerMats = [MAT.clothRed, MAT.clothSapphire, MAT.clothEmerald, MAT.clothPurple];
    [[-51.55, -11, 0], [-51.55, 9, 1], [-28.45, -11, 2], [-28.45, 9, 3]].forEach(([bx, bz, bi]) => {
      addBox(bannerMats[bi], 0.1, 4.4, 1.9, bx, 4.3, bz); // plain cloth, no invented heraldry
      addBox(MAT.brass, 0.14, 0.12, 2.1, bx, 6.55, bz);
      addCone(bannerMats[bi], 0.95, 1.1, 4, bx, 1.55, bz, Math.PI, Math.PI / 4, 0);
    });
    // armour-stand silhouette + plain shield (scenery, unlabeled)
    const top = plinth(-40, -11.5, 1.7, 0.8, MAT.pedestalDark);
    const torsoPts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; torsoPts.push(new THREE.Vector2(0.34 + 0.3 * Math.sin(t * Math.PI * 0.85), t * 1.5)); }
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 20), MAT.ironDark);
    torso.position.set(-40, top + 0.55, -11.5); torso.castShadow = true; group.add(torso);
    addSphere(MAT.ironDark, 0.34, -40, top + 2.42, -11.5, 1, 1.18, 1);
    addCone(MAT.ironDark, 0.36, 0.55, 14, -40, top + 2.95, -11.5);
    addBox(MAT.brass, 0.1, 0.5, 0.08, -40, top + 2.35, -11.12);
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(-0.75, 0.9); shieldShape.lineTo(0.75, 0.9); shieldShape.lineTo(0.75, -0.15);
    shieldShape.quadraticCurveTo(0.75, -0.85, 0, -1.15); shieldShape.quadraticCurveTo(-0.75, -0.85, -0.75, -0.15);
    shieldShape.closePath();
    const shield = new THREE.Mesh(new THREE.ExtrudeGeometry(shieldShape, { depth: 0.12, bevelEnabled: false }), MAT.clothRed);
    shield.position.set(-36.8, top + 1.15, -11.5); shield.rotation.y = 0.5; group.add(shield);
    panel({ x: -51.55, z: -1, ry: Math.PI / 2, y: 3.0, w: 2.6, img: e.img, aspect: 228 / 386,
      title: e.fa, sub: e.range_fa, accent: e.accent, type: "sign", id: "era-panel-medieval",
      dataObj: { fa: e.fa, en: e.en, title_fa: e.fa, era: "medieval", hall: "medieval", img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true } });
    comingSoonSign(-40, 6.5, Math.PI, "medieval", "medieval");
    eraVitrine(-40, 1.5, Math.PI / 2, "medieval", "medieval", MAT.woodDark, true);
    emptyVitrines([[-46, -6, Math.PI / 2], [-46, 8, Math.PI / 2], [-34, -6, -Math.PI / 2], [-34, 8, -Math.PI / 2]],
      "medieval", "medieval", MAT.woodDark);
    bench(-40, -4.5, Math.PI / 2, MAT.woodDark);
    // stained-glass colour projections + candle warmth + purple depth
    projectionPanel(stainedTex, 3.1, 4.65, -51.5, 3.9, -5.5, Math.PI / 2, 0.96);
    projectionPanel(stainedTex, 3.1, 4.65, -51.5, 3.9, 4.5, Math.PI / 2, 0.96);
    const poolCols = [0xc22444, 0x2e5ae0, 0x1e9e62, 0xe09a2e];
    [-8, -3.5, 1.5, 6.5].forEach((pz, i) => {
      glowDisc(-44.5, pz, 3.6, 0.55, 0.035, poolCols[i]);
      coneOfLight(-48.5, 4.4, pz, poolCols[i], 2.1, 7.2, 0.06, 0, -0.52);
    });
    coneOfLight(-40, 5.4, -1, 0x8a5ae0, 3.6, 6.4, 0.05);
    const candle = new THREE.PointLight(0xffb066, 26, 15, 1.9);
    candle.position.set(-40, 2.3, -4.5); group.add(candle);
    animated.flicker.push({ L: candle, base: 26 });
    for (const cz of [-7, -4.5, -2]) inst.sconces.push({ x: -40, y: 1.35, z: cz, sx: 0.65, sy: 0.65, sz: 0.65 });
    dustField(-40, -1, 20, 28, 0xd8a8ff, 220, 0.06, 0.5, 0.1, 6.4);
    hologram(-40, 3.8, 1.5, "spire", 0xe04a7e, 0.95);
    glowDisc(-40, -1, 10, 0.28, 0.03, 0x6e2ea8);
    waySign(-40, 12.5, Math.PI, "کتابخانه و آرشیو", "Library & Archive", "library", "#d8c26f");
  }

  function buildModern() {
    const e = eraOf("modern");
    // wood-panelled hall: bookcase wall, armillary sphere, telescope silhouette
    shelfWall(51.3, -13, 51.3, -4.6, -Math.PI / 2);
    shelfWall(51.3, 4.6, 51.3, 11, -Math.PI / 2);
    const top = plinth(40, -10.5, 1.9, 0.95, MAT.woodDark);
    const arm = new THREE.Group(); arm.position.set(40, top + 1.35, -10.5); group.add(arm);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18),
      std({ map: globeTex, roughness: 0.4, emissive: 0xffffff, emissiveMap: globeTex, emissiveIntensity: 0.3 }));
    arm.add(core);
    for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [0.7, 0.9], [-0.7, -0.9]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.045, 10, 48), MAT.brass);
      ring.rotation.set(rx, ry, 0); arm.add(ring);
    }
    animated.spinners.push({ obj: arm, speed: 0.14 });
    addCyl(MAT.brassDark, 0.09, 0.16, 0.95, 12, 40, top + 0.45, -10.5);
    // telescope on tripod (scenery)
    addCyl(MAT.brass, 0.17, 0.23, 2.5, 14, 46, 1.85, 8.5, 0, 0, 1.05);
    addCyl(MAT.woodDark, 0.25, 0.25, 0.5, 14, 44.9, 2.42, 8.5, 0, 0, 1.05);
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2;
      addCyl(MAT.woodDark, 0.05, 0.05, 1.7, 8, 46 + Math.cos(a) * 0.5, 0.8, 8.5 + Math.sin(a) * 0.5, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
    boxCollider(46, 8.5, 1.25, 0.8);
    panel({ x: 40, z: -16.55, ry: 0, y: 3.0, w: 3.4, img: e.img, aspect: 268 / 240,
      title: e.fa, sub: e.range_fa, accent: e.accent, type: "sign", id: "era-panel-modern",
      dataObj: { fa: e.fa, en: e.en, title_fa: e.fa, era: "modern", hall: "modern", img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true } });
    comingSoonSign(40, 11.5, Math.PI, "modern", "modern");
    eraVitrine(40, 2.5, -Math.PI / 2, "modern", "modern", MAT.woodDark, true);
    emptyVitrines([[34, -5, -Math.PI / 2], [34, 8, -Math.PI / 2], [46, -5, -Math.PI / 2]],
      "modern", "modern", MAT.woodDark);
    bench(40, -4.5, Math.PI / 2, MAT.woodDark);
    // gallery doorway dressing on the east wall
    hallEntrance(52, 0, -Math.PI / 2, 6.4, hallById.gallery, { mat: MAT.wallGallery });
    // sepia / copper / parchment: map-projection glow + armillary hologram
    const mapFloor = projectionPanel(mapProjTex, 11, 6.9, 40, 0.05, -1, 0, 0.5, true);
    if (mapFloor) { mapFloor.rotation.set(-Math.PI / 2, 0, Math.PI / 2); }
    projectionPanel(mapProjTex, 8.6, 5.4, 40, 4.1, 14.55, Math.PI, 0.9);
    hologram(40, 4.35, -10.5, "armillary", 0xe09a5a, 1.25, top + 0.2);
    coneOfLight(40, 5.4, -10.5, 0xffc98a, 2.6, 6.2, 0.055);
    coneOfLight(34, 5.4, 4, 0xc97b3f, 2.4, 6.4, 0.045, 0.12, 0.1);
    coneOfLight(46, 5.4, 4, 0xe0b878, 2.4, 6.4, 0.045, 0.12, -0.1);
    dustField(40, -1, 20, 28, 0xe8b878, 200, 0.06, 0.5, 0.08, 6.4);
    glowDisc(40, -1, 10, 0.3, 0.03, 0xc97b3f);
    waySign(40, 12.5, Math.PI, "دنیای معاصر", "Contemporary Era", "contemporary", eraOf("contemporary").accent);
  }

  function buildContemporary() {
    const e = eraOf("contemporary");
    // sleek dark-glass hall: emissive light strips, curved feature wall, chrome sculpture
    for (let i = 0; i < 6; i++)
      addBox(i % 2 ? MAT.emissiveViolet : MAT.emissiveTeal, 0.09, 5.6, 0.09, 51.55, 3.4, 20 + i * 4.4);
    for (let i = 0; i < 5; i++)
      addBox(i % 2 ? MAT.emissiveTeal : MAT.emissiveViolet, 7.5, 0.07, 0.12, 35.5, WALL_H - 0.32, 20 + i * 5.6);
    for (let i = 0; i < 5; i++)
      addBox(i % 2 ? MAT.emissiveViolet : MAT.emissiveCool, 0.09, 5.6, 0.09, 19.45, 3.4, 29 + i * 3.6);
    const curve = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 6.4, 32, 1, true, 0.5, 1.15), MAT.darkGlass);
    curve.position.set(43, 3.2, 36); group.add(curve);
    for (const th of [0.62, 0.95, 1.28, 1.58])
      boxCollider(43 + Math.sin(th) * 9, 36 + Math.cos(th) * 9, 0.55, 0.55);
    const top = plinth(35.5, 36, 2.0, 0.8, MAT.pedestalWhite);
    const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(0.85, 0.26, 90, 14), MAT.chrome);
    sculpture.position.set(35.5, top + 1.5, 36); sculpture.castShadow = true; group.add(sculpture);
    animated.spinners.push({ obj: sculpture, speed: 0.22 });
    glowDisc(35.5, 36, 4.4, 0.5);
    panel({ x: 35.5, z: 45.55, ry: Math.PI, y: 3.1, w: 3.0, img: e.img, aspect: 266 / 351,
      title: e.fa, sub: e.range_fa, accent: e.accent, frameMat: MAT.ironDark, type: "sign",
      id: "era-panel-contemporary",
      dataObj: { fa: e.fa, en: e.en, title_fa: e.fa, era: "contemporary", hall: "contemporary", img: e.img, range: e.range_fa, date_fa: e.range_fa, status: "upcoming", comingSoon: true } });
    comingSoonSign(35.5, 27, 0, "contemporary", "contemporary");
    eraVitrine(28, 36, 0, "contemporary", "contemporary", MAT.pedestalWhite, true);
    emptyVitrines([[43, 27, 0], [28, 27, 0], [43, 41, Math.PI]], "contemporary", "contemporary", MAT.pedestalWhite);
    bench(35.5, 31.5, 0, MAT.pedestalWhite);
    // electric blue / violet holograms, reflective dark glass, teal accents
    hologram(35.5, 4.9, 36, "orb", 0x8a6aff, 1.1, top + 0.2);
    hologram(28, 3.6, 36, "orb", 0x2ed8c4, 0.8);
    coneOfLight(35.5, 5.6, 30, 0x7a5cff, 3.2, 6.6, 0.06);
    coneOfLight(28, 5.4, 41, 0x2e9eff, 2.4, 6.4, 0.05, 0.1, 0.12);
    coneOfLight(43, 5.4, 27, 0x2ed8c4, 2.4, 6.4, 0.05, 0.1, -0.12);
    dustField(35.5, 30.5, 28, 26, 0x9a8aff, 260, 0.055, 0.6, 0.15, 6.6);
    glowDisc(35.5, 30.5, 12, 0.34, 0.03, 0x5a4ae0);
  }

  /* ---------------- library & gallery ---------------- */
  const BOOK_COLORS = ["#6e2b26", "#274156", "#3d5a3a", "#7a5a2e", "#4a3560", "#8a6a3a",
    "#5d2e3e", "#2e4a4a", "#77613a", "#402a1c", "#93502e", "#33526e"];
  function shelfWall(x1, z1, x2, z2, ry) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const units = Math.max(1, Math.floor(len / 2.3));
    for (let u = 0; u < units; u++) {
      const t = (u + 0.5) / units;
      const cx = x1 + (x2 - x1) * t, cz = z1 + (z2 - z1) * t;
      const put = (mat, w, h, d, lx, ly, lz) => {
        const [px, pz] = off(cx, cz, ry, lx, lz); addBox(mat, w, h, d, px, ly, pz, ry);
      };
      put(MAT.woodDark, 2.24, 4.6, 0.16, 0, 2.3, -0.3);                 // back
      for (const s of [-1, 1]) put(MAT.woodDark, 0.14, 4.6, 0.72, s * 1.08, 2.3, 0);
      put(MAT.brassDark, 2.3, 0.18, 0.8, 0, 4.68, 0);                  // cornice
      put(MAT.woodDark, 2.3, 0.34, 0.8, 0, 0.17, 0);                   // plinth
      for (let shelf = 0; shelf < 5; shelf++) {
        const sy = 0.42 + shelf * 0.86;
        put(MAT.woodDark, 2.1, 0.07, 0.66, 0, sy, 0);
        let lx = -0.98;
        while (lx < 0.92) {
          if (rng() < 0.07) { lx += rr(0.1, 0.3); continue; }         // honest gaps
          const bw = rr(0.045, 0.085), bh = rr(0.82, 1.18);
          const [px, pz] = off(cx, cz, ry, lx + bw / 2, 0.08);
          inst.books.push({ x: px, y: sy + 0.04 + 0.17 * bh, z: pz, ry,
            sx: bw / 0.055, sy: bh, sz: rr(0.85, 1.05),
            color: BOOK_COLORS[Math.floor(rng() * BOOK_COLORS.length)] });
          lx += bw + 0.006;
        }
      }
    }
    // one collider for the whole run (axis-aligned runs only)
    const hx = Math.abs(x2 - x1) / 2 + (Math.abs(Math.sin(ry)) * 0.45 + 0.1);
    const hz = Math.abs(z2 - z1) / 2 + (Math.abs(Math.cos(ry)) * 0.45 + 0.1);
    boxCollider((x1 + x2) / 2, (z1 + z2) / 2, hx, hz);
  }
  function readingTable(x, z, ry) {
    const put = (mat, w, h, d, lx, ly, lz) => {
      const [px, pz] = off(x, z, ry, lx, lz); addBox(mat, w, h, d, px, ly, pz, ry);
    };
    put(MAT.woodDark, 4.4, 0.14, 1.7, 0, 0.78, 0);
    put(MAT.brassDark, 4.5, 0.06, 1.8, 0, 0.69, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      put(MAT.woodDark, 0.18, 0.72, 0.18, sx * 2.0, 0.36, sz * 0.68);
    for (const lx of [-1.4, 0, 1.4]) { // green reading lamps
      const [px, pz] = off(x, z, ry, lx, 0);
      addCyl(MAT.brassDark, 0.05, 0.09, 0.52, 10, px, 1.1, pz);
      addCone(std({ color: 0x14532d, emissive: 0x2e8a52, emissiveIntensity: 0.9, roughness: 0.5 }),
        0.3, 0.26, 16, px, 1.42, pz);
      inst.sconces.push({ x: px, y: 1.3, z: pz, sx: 0.8, sy: 0.8, sz: 0.8 });
      glowDisc(px, pz, 1.5, 0.3, 0.87);
    }
    for (const sz of [-1, 1]) for (const lx of [-1.5, 0, 1.5]) { // chairs
      put(MAT.woodDark, 0.62, 0.09, 0.58, lx, 0.48, sz * 1.25);
      put(MAT.woodDark, 0.62, 0.85, 0.09, lx, 0.92, sz * 1.52);
      put(MAT.clothTeal, 0.54, 0.07, 0.5, lx, 0.55, sz * 1.25);
    }
    const hx = Math.abs(Math.cos(ry)) * 2.35 + Math.abs(Math.sin(ry)) * 1.65;
    const hz = Math.abs(Math.sin(ry)) * 2.35 + Math.abs(Math.cos(ry)) * 1.65;
    boxCollider(x, z, hx, hz);
  }
  function buildLibrary() {
    shelfWall(-51.2, 19, -51.2, 43, Math.PI / 2);
    shelfWall(-50, 15.75, -43.2, 15.75, 0);
    shelfWall(-36.8, 15.75, -32, 15.75, 0);
    shelfWall(-50, 45.25, -27, 45.25, Math.PI);
    readingTable(-38, 25.5, 0); readingTable(-38, 33.5, 0); readingTable(-38, 41, 0);
    panel({ x: -19.55, z: 36, ry: -Math.PI / 2, y: 3.4, w: 4.6, img: "images/feat-library.jpg", aspect: 1.5,
      title: "کتابخانه‌ی تاریخی", sub: "منابع، مقالات و تصاویر ارزشمند", accent: "#d8c26f", type: "sign",
      id: "library-feature",
      dataObj: { fa: "کتابخانه و آرشیو", en: "Library & Archive", title_fa: "کتابخانه‌ی تاریخی",
        img: "images/feat-library.jpg", hall: "library",
        note_fa: hallById.library.note_fa, note_en: hallById.library.note_en } });
    // report index wall: featured published reports, real links
    ["paleo-ep2", "paleo-ep5", "three-kings", "hatshepsut"].forEach((slug, i) => {
      const r = repBySlug[slug]; if (!r) return;
      panel({ x: -19.55, z: [28.4, 31.6, 40.4, 43.6][i], ry: -Math.PI / 2, w: 2.9, img: r.img,
        title: r.title_fa, sub: "قسمت " + r.episode + " · " + r.date_fa,
        accent: eraOf(r.era).accent, id: "library-report-" + slug, dataObj: reportData(r, "library") });
    });
    portal(-24.5, 42.5, -2.47, "lobby", "تالار مرکزی", "Central Lobby", 1);
    waySign(-40, 18.5, Math.PI, "دوران میانه", "Middle Ages", "medieval", eraOf("medieval").accent);
    glowDisc(-38, 33, 8, 0.4, 0.03, 0x9ed88a);
    // warm green / amber reading-lamp glow over wood
    for (const tz of [25.5, 33.5, 41]) {
      coneOfLight(-38, 3.1, tz, 0x7ed89a, 2.5, 3.4, 0.06);
      glowDisc(-38, tz, 3.4, 0.42, 0.87, 0xffe0a8);
    }
    coneOfLight(-35.5, 5.6, 30.5, 0xffd9a0, 3.6, 6.4, 0.045);
    dustField(-35.5, 30.5, 28, 26, 0xcfe8a8, 180, 0.055, 0.45, 0.06, 6.2);
    hologram(-38, 3.15, 33.5, "frame", 0x7ed89a, 0.9, 0.85);
  }
  function buildGallery() {
    // track-light bars + framed real images on both long walls
    for (const z of [-13.8, 11.8]) {
      addBox(MAT.ironDark, 24, 0.12, 0.18, 72, 6.55, z);
      for (let i = 0; i < 8; i++) {
        addCyl(MAT.ironDark, 0.11, 0.14, 0.34, 10, 61.5 + i * 3, 6.32, z, z < 0 ? -0.5 : 0.5, 0, 0);
        inst.sconces.push({ x: 61.5 + i * 3, y: 6.18, z: z + (z < 0 ? 0.18 : -0.18), sx: 0.75, sy: 0.75, sz: 0.75 });
      }
    }
    const north = [
      repBySlug["paleo-ep3"], repBySlug["paleo-ep5"],
      upByEra("neolithic")[0], upByEra("bronze").find(u => u.title_fa === "سارگون"),
      repBySlug["hatshepsut"],
    ];
    const south = [
      repBySlug["paleo-ep7"], repBySlug["paleo-ep8"], repBySlug["neolithic-ep1"],
      repBySlug["three-kings"], upByEra("bronze").find(u => u.title_fa === "حمورابی"),
    ];
    const place = (list, z, ry) => list.forEach((r, i) => {
      if (!r) return;
      panel({ x: 63.5 + i * 4.6, z, ry, y: 2.5, w: 3.7, img: r.img, title: r.title_fa,
        sub: (r.slug ? "قسمت " + r.episode : "به‌زودی · قسمت " + r.episode) + " · " + r.date_fa,
        accent: eraOf(r.era).accent, frameMat: MAT.ironDark,
        id: "gallery-" + (r.slug || ("upcoming-" + r.era + "-" + r.episode)),
        type: r.slug ? "report" : "artifact", dataObj: reportData(r, "gallery") });
    });
    place(north, -15.55, 0);
    place(south, 13.55, Math.PI);
    panel({ x: 85.55, z: -6, ry: -Math.PI / 2, y: 3.1, w: 7.2, img: "images/feat-egypt.jpg", aspect: 1.5,
      title: "تمدن‌های باستانی", sub: bronze.range_fa, accent: bronze.accent, frameMat: MAT.ironDark,
      type: "sign", id: "gallery-egypt",
      dataObj: { fa: "تمدن‌های باستان", en: "Ancient Civilizations", title_fa: "تمدن‌های باستانی",
        img: "images/feat-egypt.jpg", era: "bronze", hall: "gallery", range: bronze.range_fa } });
    panel({ x: 85.55, z: 5.5, ry: -Math.PI / 2, y: 3.1, w: 7.2, img: "images/hero-museum.jpg", aspect: 2.33,
      title: "یه روز در گذشته", sub: "موزه‌ی سه‌بعدی تاریخ بشر", accent: "#d9b66d", frameMat: MAT.ironDark,
      type: "sign", id: "gallery-hero",
      dataObj: { fa: "یه روز در گذشته", en: "A Day in the Past", title_fa: "یه روز در گذشته",
        img: "images/hero-museum.jpg", hall: "gallery" } });
    bench(66, -1, 0, MAT.pedestalDark); bench(74, -1, 0, MAT.pedestalDark); bench(81, -1, Math.PI / 2, MAT.pedestalDark);
    portal(60.5, 10.5, 1.86, "lobby", "تالار مرکزی", "Central Lobby", 1);
    const meshes = signPlane("نگارخانه", "Gallery", "طبقه سوم", "#d9b66d", 5.2, 1.6, 58.4, 5.6, 0, Math.PI / 2, true);
    addBox(MAT.ironDark, 0.18, 1.9, 5.5, 58.4, 5.6, 0);
    addInteractable("sign-gallery-inside", "sign", 60, 2.2, 0, 3.4, {
      fa: "نگارخانه", en: "Gallery", title_fa: "نگارخانه", hall: "gallery",
      note_fa: hallById.gallery.note_fa, note_en: hallById.gallery.note_en, img: "images/hero-museum.jpg",
    }, meshes);
    glowDisc(72, -1, 9, 0.42, 0.03, 0xfff0d8);
    // neutral museum spots; each artwork keeps its era colour accent
    for (let i = 0; i < 5; i++) {
      coneOfLight(63.5 + i * 4.6, 5.2, -13.4, 0xfff4e0, 1.7, 5.6, 0.06, -0.3, 0);
      coneOfLight(63.5 + i * 4.6, 5.2, 11.4, 0xfff4e0, 1.7, 5.6, 0.06, 0.3, 0);
    }
    const accentCols = [0xff7a2e, 0x7fae5a, 0x3fa7a0, 0x2e6fd8, 0xc22444];
    for (let i = 0; i < 5; i++) {
      glowDisc(63.5 + i * 4.6, -13.6, 2.3, 0.5, 0.035, accentCols[i]);
      glowDisc(63.5 + i * 4.6, 11.6, 2.3, 0.5, 0.035, accentCols[(i + 2) % 5]);
    }
    dustField(72, -1, 26, 24, 0xf0e8d8, 160, 0.05, 0.42, 0.06, 6.2);
    hologram(74, 3.6, -1, "frame", 0xe8e2d4, 1.0);
  }

  /* ---------------- build ---------------- */
  buildLights();
  buildShell();
  buildLobby();
  buildEntrance();
  buildPrehistory();
  buildAncient();
  buildClassical();
  buildMedieval();
  buildModern();
  buildContemporary();
  buildLibrary();
  buildGallery();
  mergeAdditive(glowGroup, true);
  mergeAdditive(shaftGroup, false);
  const coneMergedMat = mergeAdditive(coneGroup, false);
  if (coneMergedMat) { coneMergedMat.userData.baseOpacity = 1; animated.coneMats = [coneMergedMat]; }
  mergeBuckets();
  buildInstanced();
  group.userData = { halls: HALLS, interactables, colliders, bounds };

  /* ---------------- quality & animation ---------------- */
  let quality = opts.quality || "high";
  function setQuality(q) {
    quality = ["high", "medium", "economy"].includes(q) ? q : "high";
    decor.visible = quality !== "economy";               // lobby dust
    shaftGroup.visible = quality === "high";             // per-panel light shafts
    coneGroup.visible = quality !== "economy";           // volumetric hall cones
    glowGroup.visible = quality !== "economy";           // floor glow discs / pools
    particleGroup.visible = quality !== "economy";       // per-hall luminous dust
    holoGroup.visible = true;                            // holograms are hall identity
    if (dust) dust.visible = quality !== "economy";
    // particle counts scale by draw range; cone opacity scales down on medium
    const frac = quality === "high" ? 1 : quality === "medium" ? 0.45 : 0;
    for (const pts of animated.particles)
      if (pts.geometry && pts.geometry.setDrawRange)
        pts.geometry.setDrawRange(0, Math.floor(pts.userData.count * frac));
    const coneFrac = quality === "high" ? 1 : 0.62;
    for (const m of animated.coneMats) m.opacity = (m.userData.baseOpacity || 0.06) * coneFrac;
    MAT.glass.opacity = quality === "high" ? 0.16 : quality === "medium" ? 0.13 : 0.1;
    const envFrac = quality === "high" ? 1 : quality === "medium" ? 0.7 : 0.35;
    for (const [m, v] of ENV_MATS) m.envMapIntensity = v * envFrac;
    if (animated.spot) animated.spot.castShadow = quality !== "economy";
    for (const { L, base, hallId, secondary } of hallLights) {
      L.visible = !(quality === "economy" && secondary); // fewer lights to shade
      L.intensity = quality === "economy" && hallId !== "lobby" ? base * 0.62 : base;
    }
    const aniso = quality === "high" ? 8 : quality === "medium" ? 4 : 2;
    for (const t of allTextures) { t.anisotropy = aniso; t.needsUpdate = true; }
    return quality;
  }
  function setReducedMotion(v) { reducedMotion = !!v; return reducedMotion; }
  setQuality(quality);

  function update(t = 0, dt = 0.016) {
    const step = Math.min(Math.max(dt, 0), 0.05);
    if (reducedMotion) { // static scene: no particle/camera/object animation
      for (const f of animated.flicker) f.L.intensity = f.base;
      return;
    }
    if (animated.globe) animated.globe.rotation.y += step * 0.055;
    if (globeRings) {
      globeRings.rotation.y -= step * 0.028;
      globeRings.rotation.x = Math.sin(t * 0.11) * 0.14;
    }
    for (let i = 0; i < animated.portals.length; i++) {
      const ring = animated.portals[i];
      const pulse = 1 + Math.sin(t * 2.1 + i * 1.7) * 0.045;
      ring.scale.set(pulse, pulse, 1);
      if (ring.material) ring.material.emissiveIntensity = 2.1 + Math.sin(t * 2.1 + i * 1.7) * 0.55;
    }
    for (const f of animated.flicker)
      f.L.intensity = f.base * (0.88 + 0.1 * Math.sin(t * 11.3) + 0.07 * Math.sin(t * 23.7 + 1.7));
    for (const s of animated.spinners) s.obj.rotation.y += step * s.speed;
    if (dust && dust.visible) {
      dust.rotation.y += step * 0.008;
      dust.position.y = Math.sin(t * 0.24) * 0.16;
    }
    // holograms rotate + bob (slower on medium, still on economy)
    const holoSpeed = quality === "economy" ? 0 : quality === "medium" ? 0.55 : 1;
    for (const h of animated.holograms) {
      h.rotation.y += step * h.userData.speed * holoSpeed;
      h.position.y = h.userData.baseY + Math.sin(t * 0.9 + h.userData.phase) * 0.09 * holoSpeed;
    }
    // projection panels breathe very subtly
    for (let i = 0; i < animated.projections.length; i++) {
      const m = animated.projections[i];
      m.opacity = (m.userData.baseOpacity || 0.9) * (0.94 + 0.06 * Math.sin(t * 0.7 + i * 1.9));
    }
    // fire flames flicker in scale + opacity
    for (const f of animated.flames) {
      const k = 0.88 + 0.16 * Math.sin(t * 9.1 + f.phase) + 0.08 * Math.sin(t * 17.3 + f.phase * 2);
      f.m.scale.set(2 - k > 1.18 ? 1.18 : 2 - k, k, 2 - k > 1.18 ? 1.18 : 2 - k);
      f.mat.opacity = 0.26 + 0.1 * Math.sin(t * 11.7 + f.phase);
    }
    // per-hall dust: rising embers/ash where rise>0, gentle drift elsewhere
    if (particleGroup.visible) for (const pts of animated.particles) {
      const u = pts.userData;
      if (u.rise > 0) {
        const arr = pts.geometry.attributes.position.array;
        const n = quality === "medium" ? Math.floor(u.count * 0.45) : u.count;
        for (let i = 0; i < n; i++) {
          let y = arr[i * 3 + 1] + step * u.rise * (0.6 + (i % 7) * 0.09);
          if (y > 6.8) y = 0.35;
          arr[i * 3 + 1] = y;
          arr[i * 3] = u.base[i * 3] + Math.sin(t * 0.6 + i) * 0.14;
        }
        pts.geometry.attributes.position.needsUpdate = true;
      } else {
        pts.rotation.y = Math.sin(t * 0.05 + u.phase) * 0.02;
        pts.position.y = Math.sin(t * 0.3 + u.phase) * 0.12;
      }
    }
    if (highlight.visible) {
      const p = 1 + Math.sin(t * 2.6) * 0.07;
      highlight.scale.set(p, 1, p);
      hlRingMat.opacity = 0.72 + 0.24 * Math.sin(t * 2.6);
    }
  }

  return {
    group, colliders, interactables, halls: HALLS, bounds, setQuality, update,
    setReducedMotion, setHighlight, clearHighlight,
    vfx: { particles: animated.particles.reduce((a, p2) => a + p2.userData.count, 0),
      holograms: animated.holograms.length, cones: animated.coneCount || 0,
      projections: animated.projections.length, lights: hallLights.length },
    environment: { background: 0x0b0e16, fog: { color: 0x0b0e16, near: 55, far: 140 } },
  };
}
export default buildMuseum;
