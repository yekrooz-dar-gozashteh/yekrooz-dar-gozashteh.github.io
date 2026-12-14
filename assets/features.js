/* یه روز در گذشته — features.js
   Search (full-text, Persian-normalized) · Share · Related · Follow (RSS+Instagram) · Comments (giscus, gated)
   Mount points (all optional, dir=rtl pages):
     <div data-yk-search></div>            search button + modal (index lazy-loaded on first open)
     <div data-yk-share></div>             share row for current page
     <div data-yk-related></div>           related reports for current slug
     <div data-yk-follow></div>            RSS + Instagram follow (no email form — see REPORT.md)
     <div data-yk-comments></div>          giscus ONLY if fully configured below; otherwise renders nothing
     <div data-yk-comments="note"></div>   same, but shows an honest note + Instagram link until configured
   Optional config before this script:
     window.YEKROOZ_FEATURES = { base:"../", giscus:{repo:"owner/repo",repoId:"R_…",category:"…",categoryId:"DIC_…"} };
   No fake buttons: every control either works or is not rendered. */
(function () {
  "use strict";
  var CFG = window.YEKROOZ_FEATURES || {};
  var BASE = typeof CFG.base === "string" ? CFG.base : null;
  if (BASE === null) {
    var s = document.currentScript, src = s && s.src ? s.src : "", marker = "assets/features.js", i = src.lastIndexOf(marker);
    BASE = i >= 0 ? src.slice(0, i) : "";
  }
  var SITE = "https://yekrooz-dar-gozashteh.github.io/";
  var INSTAGRAM = "https://www.instagram.com/yekrooz.dar.gozashteh";
  function url(p) { return BASE + p; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Persian normalization (mirror of tools/build_index_feed_related.py) ---------- */
  var MAP = { "ي": "ی", "ى": "ی", "ك": "ک", "ة": "ه", "ؤ": "و", "إ": "ا", "أ": "ا", "ٱ": "ا", "‌": " ", "‍": "", "٫": ".", "٬": "" };
  function normChar(c) {
    if (MAP[c] !== undefined) return MAP[c];
    var code = c.charCodeAt(0);
    if (code >= 0x064b && code <= 0x0652 || code === 0x0670 || code === 0x0640) return ""; // اعراب و کشیدگی
    if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0); // ۰-۹
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660); // ٠-٩
    return c.toLowerCase();
  }
  function normalize(s) { var out = ""; for (var i = 0; i < s.length; i++) out += normChar(s[i]); return out.replace(/\s+/g, " ").trim(); }
  /* normalized string + map[normIndex] = originalIndex, for exact highlighting */
  function normalizeWithMap(s) {
    var out = "", map = [], pendingSpace = -1;
    for (var i = 0; i < s.length; i++) {
      var c = normChar(s[i]);
      if (c === "") continue;
      if (/\s/.test(c)) { if (out && pendingSpace < 0) pendingSpace = i; continue; }
      if (pendingSpace >= 0) { out += " "; map.push(pendingSpace); pendingSpace = -1; }
      for (var k = 0; k < c.length; k++) { out += c[k]; map.push(i); }
    }
    return { text: out, map: map };
  }

  /* ---------- Search ---------- */
  var indexPromise = null;
  function loadIndex() {
    if (!indexPromise) indexPromise = fetch(url("assets/search-index.json")).then(function (r) {
      if (!r.ok) throw new Error("index " + r.status); return r.json();
    }).then(function (data) {
      data.docs.forEach(function (d) {
        d._title = normalize(d.heading + " " + d.title);
        d._head = normalize((d.headings || []).join(" "));
        var nm = normalizeWithMap(d.text); d._norm = nm.text; d._map = nm.map;
      });
      return data;
    });
    return indexPromise;
  }
  function count(hay, needle) { var n = 0, i = 0; while ((i = hay.indexOf(needle, i)) >= 0) { n++; i += needle.length; } return n; }
  function search(docs, rawQuery) {
    var q = normalize(rawQuery); if (!q) return [];
    var terms = q.split(" ").filter(Boolean), out = [];
    docs.forEach(function (d) {
      var score = 0, firstPos = -1;
      for (var t = 0; t < terms.length; t++) {
        var term = terms[t];
        var inTitle = count(d._title, term), inHead = count(d._head, term), inText = count(d._norm, term);
        if (!inTitle && !inHead && !inText) return; // AND semantics
        score += inTitle * 30 + inHead * 8 + Math.min(inText, 20);
        var p = d._norm.indexOf(term); if (p >= 0 && (firstPos < 0 || p < firstPos)) firstPos = p;
      }
      if (terms.length > 1 && d._norm.indexOf(q) >= 0) score += 40; // exact phrase
      out.push({ doc: d, score: score, pos: firstPos, terms: terms });
    });
    return out.sort(function (a, b) { return b.score - a.score; }).slice(0, 30);
  }
  function snippet(r) {
    var d = r.doc; if (r.pos < 0) return esc(d.desc || d.text.slice(0, 180));
    var startN = Math.max(0, r.pos - 90), endN = Math.min(d._norm.length, r.pos + 170);
    var start = d._map[startN] || 0, end = (d._map[endN - 1] || d.text.length - 1) + 1;
    var html = (start > 0 ? "… " : ""), cursor = start;
    var hits = [];
    r.terms.forEach(function (term) {
      var i = startN;
      while ((i = d._norm.indexOf(term, i)) >= 0 && i < endN) { hits.push([d._map[i], (d._map[i + term.length - 1] || d._map[i]) + 1]); i += term.length; }
    });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    hits.forEach(function (h) {
      if (h[0] < cursor) return;
      html += esc(d.text.slice(cursor, h[0])) + "<mark>" + esc(d.text.slice(h[0], h[1])) + "</mark>"; cursor = h[1];
    });
    html += esc(d.text.slice(cursor, end)) + (end < d.text.length ? " …" : "");
    return html;
  }
  function openSearch() {
    var overlay = el("div", "yk yk-overlay"); overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "جست‌وجو در گزارش‌ها");
    var dialog = el("div", "yk-dialog");
    var head = el("div", "yk-dialog-head");
    var input = el("input", "yk-input"); input.type = "search"; input.placeholder = "جست‌وجو در متن هر ۴۵ گزارش…"; input.setAttribute("aria-label", "عبارت جست‌وجو");
    var close = el("button", "yk-close", "×"); close.type = "button"; close.setAttribute("aria-label", "بستن جست‌وجو");
    var status = el("div", "yk-status", "در حال بارگذاری نمایه‌ی جست‌وجو…");
    var results = el("div", "yk-results");
    head.appendChild(input); head.appendChild(close);
    dialog.appendChild(head); dialog.appendChild(status); dialog.appendChild(results); overlay.appendChild(dialog);
    document.body.appendChild(overlay); input.focus();
    var data = null, timer = null;
    loadIndex().then(function (d) { data = d; status.textContent = "متن کامل " + d.count + " گزارش آماده است؛ واژه یا عبارت بنویسید."; run(); })
      .catch(function () { status.textContent = "نمایه‌ی جست‌وجو بارگذاری نشد؛ اتصال اینترنت را بررسی و دوباره تلاش کنید."; });
    function run() {
      if (!data) return;
      var q = input.value.trim(); results.innerHTML = "";
      if (!q) { status.textContent = "متن کامل " + data.count + " گزارش آماده است؛ واژه یا عبارت بنویسید."; return; }
      var found = search(data.docs, q);
      status.textContent = found.length ? found.length + " گزارش پیدا شد." : "گزارشی با این عبارت پیدا نشد؛ شکل دیگری از واژه را امتحان کنید.";
      found.forEach(function (r) {
        var a = el("a", "yk-result"); a.href = url(r.doc.url);
        a.appendChild(el("h3", null, r.doc.heading));
        a.appendChild(el("span", "yk-season", "فصل " + r.doc.season));
        var p = el("p"); p.innerHTML = snippet(r); a.appendChild(p);
        results.appendChild(a);
      });
    }
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 160); });
    function shut() { overlay.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") shut(); }
    close.addEventListener("click", shut);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) shut(); });
    document.addEventListener("keydown", onKey);
  }
  document.querySelectorAll("[data-yk-search]").forEach(function (mount) {
    mount.classList.add("yk");
    var b = el("button", "yk-btn", "جست‌وجو در گزارش‌ها"); b.type = "button";
    b.addEventListener("click", openSearch); mount.appendChild(b);
  });

  /* ---------- Share ---------- */
  document.querySelectorAll("[data-yk-share]").forEach(function (mount) {
    mount.classList.add("yk");
    mount.appendChild(el("h2", "yk-title", "اشتراک‌گذاری این گزارش"));
    var row = el("div", "yk-row");
    var pageUrl = location.href.split("#")[0], title = document.title;
    var u = encodeURIComponent(pageUrl), t = encodeURIComponent(title);
    function link(label, href) { var a = el("a", "yk-btn", label); a.href = href; a.target = "_blank"; a.rel = "noopener"; row.appendChild(a); }
    if (navigator.share) {
      var native = el("button", "yk-btn", "اشتراک‌گذاری…"); native.type = "button";
      native.addEventListener("click", function () { navigator.share({ title: title, url: pageUrl }).catch(function () {}); });
      row.appendChild(native);
    }
    link("تلگرام", "https://t.me/share/url?url=" + u + "&text=" + t);
    link("واتس‌اپ", "https://wa.me/?text=" + t + "%20" + u);
    link("ایکس", "https://twitter.com/intent/tweet?url=" + u + "&text=" + t);
    link("فیسبوک", "https://www.facebook.com/sharer/sharer.php?u=" + u);
    link("لینکدین", "https://www.linkedin.com/sharing/share-offsite/?url=" + u);
    var mail = el("a", "yk-btn", "ایمیل"); mail.href = "mailto:?subject=" + t + "&body=" + u; row.appendChild(mail);
    var copy = el("button", "yk-btn", "کپی پیوند"); copy.type = "button";
    copy.addEventListener("click", function () {
      function done() { copy.textContent = "پیوند کپی شد ✓"; setTimeout(function () { copy.textContent = "کپی پیوند"; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pageUrl).then(done).catch(function () { fallback(); });
      else fallback();
      function fallback() { var ta = el("textarea"); ta.value = pageUrl; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { copy.textContent = pageUrl; } ta.remove(); }
    });
    row.appendChild(copy); mount.appendChild(row);
  });

  /* ---------- Related ---------- */
  document.querySelectorAll("[data-yk-related]").forEach(function (mount) {
    var slug = (location.pathname.replace(/\/+$/, "").split("/").pop() || "");
    fetch(url("assets/related.json")).then(function (r) { return r.json(); }).then(function (related) {
      var items = related[slug]; if (!items || !items.length) return;
      mount.classList.add("yk");
      mount.appendChild(el("h2", "yk-title", "گزارش‌های مرتبط"));
      var grid = el("div", "yk-grid");
      items.forEach(function (it) {
        var a = el("a", "yk-card"); a.href = url(it.url);
        a.appendChild(el("span", "yk-season", "فصل " + it.season));
        a.appendChild(el("h3", null, it.title));
        grid.appendChild(a);
      });
      mount.appendChild(grid);
    }).catch(function () { /* render nothing rather than a broken box */ });
  });

  /* ---------- Follow: real RSS + real Instagram; NO email form ---------- */
  document.querySelectorAll("[data-yk-follow]").forEach(function (mount) {
    mount.classList.add("yk");
    mount.appendChild(el("h2", "yk-title", "از قسمت تازه جا نمانید"));
    var row = el("div", "yk-row");
    var ig = el("a", "yk-btn", "دنبال‌کردن در اینستاگرام"); ig.href = INSTAGRAM; ig.target = "_blank"; ig.rel = "noopener"; row.appendChild(ig);
    var rss = el("a", "yk-btn", "خوراک RSS گزارش‌ها"); rss.href = url("feed.xml"); row.appendChild(rss);
    var copy = el("button", "yk-btn", "کپی نشانی RSS"); copy.type = "button";
    copy.addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(SITE + "feed.xml").then(function () {
        copy.textContent = "نشانی RSS کپی شد ✓"; setTimeout(function () { copy.textContent = "کپی نشانی RSS"; }, 2000);
      });
    });
    row.appendChild(copy); mount.appendChild(row);
    mount.appendChild(el("p", "yk-note", "نشانی RSS را در هر برنامه‌ی خبرخوانی (مثل Feedly) اضافه کنید تا گزارش تازه خودکار به دستتان برسد. این سایت فرم ایمیل ندارد؛ نشانی ایمیل شما هیچ‌جا جمع نمی‌شود."));
  });

  /* ---------- Comments: giscus only when really configured ---------- */
  document.querySelectorAll("[data-yk-comments]").forEach(function (mount) {
    var g = CFG.giscus;
    var ready = g && g.repo && g.repoId && g.category && g.categoryId;
    if (!ready) {
      if (mount.getAttribute("data-yk-comments") === "note") {
        mount.classList.add("yk");
        mount.appendChild(el("h2", "yk-title", "گفت‌وگو"));
        var p = el("p", "yk-note", "بخش نظرهای سایت هنوز راه نیفتاده است؛ تا آن روز، زیر پست همان قسمت در ");
        var a = el("a", null, "اینستاگرام «یه روز در گذشته»"); a.href = INSTAGRAM; a.target = "_blank"; a.rel = "noopener";
        p.appendChild(a); p.appendChild(document.createTextNode(" گفت‌وگو کنید."));
        mount.appendChild(p);
      }
      return; // no fake comment box, ever
    }
    mount.classList.add("yk");
    mount.appendChild(el("h2", "yk-title", "نظر و گفت‌وگو"));
    var theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    var script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.setAttribute("data-repo", g.repo);
    script.setAttribute("data-repo-id", g.repoId);
    script.setAttribute("data-category", g.category);
    script.setAttribute("data-category-id", g.categoryId);
    script.setAttribute("data-mapping", "pathname");
    script.setAttribute("data-strict", "1");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", theme);
    script.setAttribute("data-lang", "fa");
    script.setAttribute("data-loading", "lazy");
    script.crossOrigin = "anonymous"; script.async = true;
    mount.appendChild(script);
  });
})();
