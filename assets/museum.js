/* یه روز در گذشته — shared museum behaviour. Vanilla JS, no dependencies.
   Load order on every page:
     <script>window.MUSEUM_BASE = "" | "../" | "../../";</script>
     <script src="{BASE}assets/data.js"></script>
     <script src="{BASE}assets/museum.js" defer></script>
   Every feature is guarded: a missing element never throws.
   All dynamic text goes through textContent, never HTML-string injection. */
(function () {
  "use strict";

  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* keep false */ }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function base() {
    return typeof window.MUSEUM_BASE === "string" ? window.MUSEUM_BASE : "";
  }
  function url(path) {
    if (typeof window.MuseumUrl === "function") return window.MuseumUrl(path);
    if (!path) return base() || "./";
    if (/^(https?:)?\/\//i.test(path) || path.charAt(0) === "#" ||
        path.charAt(0) === "/" || /^data:/i.test(path)) return path;
    return base() + path;
  }
  function lockScroll(on) {
    if (document.body) document.body.classList.toggle("is-locked", !!on);
  }
  function focusables(container) {
    if (!container) return [];
    return $$('a[href],button:not([disabled]),input:not([disabled]),' +
              'select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
              container).filter(function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }
  function trapTab(container, event) {
    if (event.key !== "Tab") return;
    var items = focusables(container);
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }

  /* ---------- Persian / Arabic normalization ---------- */
  function normalizeText(value) {
    if (value == null) return "";
    var s = String(value);
    s = s.replace(/ي/g, "ی")          /* Arabic yeh -> Persian yeh */
         .replace(/ك/g, "ک")          /* Arabic kaf -> Persian kaf */
         .replace(/ى/g, "ی")
         .replace(/ة/g, "ه")
         .replace(/ؤ/g, "و")
         .replace(/[إأآ]/g, "ا")
         .replace(/[ً-ٰٟ]/g, "")   /* tanwin / harakat */
         .replace(/ـ/g, "")           /* tatweel */
         .replace(/[‌‍]/g, " ")  /* ZWNJ / ZWJ -> space */
         .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
         .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
         .toLowerCase()
         .replace(/\s+/g, " ")
         .trim();
    return s;
  }
  function matchesQuery(haystack, query) {
    var h = normalizeText(haystack), q = normalizeText(query);
    if (!q) return true;
    return q.split(" ").every(function (word) { return h.indexOf(word) !== -1; });
  }

  /* ---------- Mobile drawer ---------- */
  function initMenu() {
    var btn = $("[data-menu-btn]");
    var drawer = $("[data-mobile-drawer]");
    if (!btn || !drawer) return;
    var backdrop = $("[data-drawer-backdrop]");
    var lastFocus = null;

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      if (backdrop) backdrop.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      lockScroll(open);
      if (open) {
        lastFocus = document.activeElement;
        var first = $("[data-drawer-close]", drawer) || focusables(drawer)[0];
        if (first) first.focus();
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      }
    }
    function isOpen() { return drawer.classList.contains("is-open"); }

    btn.addEventListener("click", function () { setOpen(!isOpen()); });
    if (backdrop) backdrop.addEventListener("click", function () { setOpen(false); });
    $$("[data-drawer-close]", drawer).forEach(function (el) {
      el.addEventListener("click", function () { setOpen(false); });
    });
    $$("a[href]", drawer).forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (!isOpen()) return;
      if (event.key === "Escape") setOpen(false);
      else trapTab(drawer, event);
    });
    document.addEventListener("click", function (event) {
      if (!isOpen()) return;
      if (!drawer.contains(event.target) && !btn.contains(event.target)) setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && isOpen()) setOpen(false);
    });
  }

  /* ---------- Scroll progress + back to top ---------- */
  function initScrollUi() {
    var bar = $("[data-scroll-progress]");
    var topBtn = $("[data-back-to-top]");
    if (!bar && !topBtn) return;
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.scrollTop || 0;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      if (topBtn) topBtn.classList.toggle("is-visible", y > 600);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
    if (topBtn) {
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      });
    }
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var items = $$(".reveal, [data-reveal]");
    if (!items.length) return;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("reveal-pending");
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add("is-visible");
      } else {
        el.classList.add("reveal-pending");
        io.observe(el);
      }
    });
  }

  /* ---------- Smooth anchors (reduced-motion safe) ---------- */
  function initAnchors() {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (event) {
        var id = a.getAttribute("href");
        if (!id || id === "#") return;
        var target = null;
        try { target = document.querySelector(id); } catch (e) { target = null; }
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        if (window.history && window.history.pushState) {
          window.history.pushState(null, "", id);
        }
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Active nav link ---------- */
  function normalizePath(path) {
    var p = String(path || "/");
    p = p.replace(/index\.html?$/i, "");
    if (p.charAt(p.length - 1) !== "/") p += "/";
    return p;
  }
  function initActiveNav() {
    /* موزه/تالارها share one href; their active state (split by the
       ?hall= param) is set by buildNavLink/navIsActive, so the
       href-equality pass below must not touch them. */
    var links = $$(".main-nav .nav-link:not([data-nav-contact]):not([data-nav-museum]):not([data-nav-halls]), " +
                   ".drawer-nav .nav-link:not([data-nav-contact]):not([data-nav-museum]):not([data-nav-halls])");
    if (!links.length || !window.location) return;
    /* #contact marker was set by the nav rebuild; do not override it. */
    if (window.location.hash === "#contact") return;
    var here = normalizePath(window.location.pathname);
    var best = null, bestLen = -1;
    links.forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      var target;
      try { target = normalizePath(new URL(href, window.location.href).pathname); }
      catch (e) { return; }
      var match = a.hasAttribute("data-nav-home") ? here === target : here.indexOf(target) === 0;
      if (match && target.length > bestLen) { best = a; bestLen = target.length; }
    });
    if (best) {
      links.forEach(function (a) {
        var same = a.getAttribute("href") === best.getAttribute("href");
        a.classList.toggle("is-active", same);
        if (same) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    }
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    $$("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Global search overlay ---------- */
  function eraName(data, eraId) {
    var eras = (data && data.eras) || [];
    for (var i = 0; i < eras.length; i++) {
      if (eras[i].id === eraId) return eras[i].fa || eras[i].en || "";
    }
    return "";
  }
  function buildSearchIndex() {
    var data = window.MUSEUM_DATA;
    if (!data) return [];
    var index = [];
    (data.reports || []).forEach(function (r) {
      index.push({
        title: r.title_fa || "", subtitle: r.subtitle_fa || "",
        meta: eraName(data, r.era) + (r.date_fa ? " · " + r.date_fa : ""),
        img: r.img || "", href: url(r.url || ((r.slug || "") + "/")),
        badge: "",
        haystack: [r.title_fa, r.subtitle_fa, r.date_fa, eraName(data, r.era),
                   "قسمت " + r.episode, "فصل " + r.season].join(" ")
      });
    });
    (data.upcoming || []).forEach(function (u) {
      index.push({
        title: u.title_fa || "", subtitle: u.subtitle_fa || "",
        meta: eraName(data, u.era) + (u.date_fa ? " · " + u.date_fa : ""),
        img: u.img || "", href: url(u.url || ("eras/" + u.era + "/")),
        badge: "به‌زودی",
        haystack: [u.title_fa, u.subtitle_fa, u.date_fa, eraName(data, u.era),
                   "قسمت " + u.episode, "به‌زودی"].join(" ")
      });
    });
    (data.eras || []).forEach(function (e) {
      index.push({
        title: e.fa || "", subtitle: e.en || "",
        meta: e.range_fa || "",
        img: e.img || "", href: url(e.url || ("eras/" + e.id + "/")),
        badge: e.status === "soon" ? "به‌زودی" : "",
        haystack: [e.fa, e.en, e.range_fa].join(" ")
      });
    });
    return index;
  }

  function initSearch() {
    var overlay = $("[data-search-overlay]");
    var openers = $$("[data-search-open]");
    if (!overlay || !openers.length) return;
    var input = $("[data-search-input]", overlay);
    var resultsBox = $("[data-search-results]", overlay);
    var status = $("[data-search-status]", overlay);
    if (!input || !resultsBox) return;
    var index = buildSearchIndex();
    var activeIdx = -1;
    var lastFocus = null;

    function clearResults() {
      while (resultsBox.firstChild) resultsBox.removeChild(resultsBox.firstChild);
      activeIdx = -1;
      input.removeAttribute("aria-activedescendant");
    }
    function message(text, cls) {
      clearResults();
      var p = document.createElement("p");
      p.className = cls || "search-hint";
      p.textContent = text;
      resultsBox.appendChild(p);
      if (status) status.textContent = text;
    }
    function render(query) {
      var q = normalizeText(query);
      if (!q) {
        message("نام یک قسمت، دوره یا موضوع را بنویسید؛ مثلاً «آتش» یا «هتشپسوت».");
        return;
      }
      var hits = index.filter(function (item) {
        return matchesQuery(item.haystack, q);
      }).slice(0, 12);
      if (!hits.length) {
        message("نتیجه‌ای برای «" + query.trim() + "» پیدا نشد. واژه‌ی دیگری را امتحان کنید.",
                "search-empty");
        return;
      }
      clearResults();
      hits.forEach(function (item, i) {
        var a = document.createElement("a");
        a.className = "search-result";
        a.href = item.href;
        a.id = "museum-search-result-" + i;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        if (item.img) {
          var img = document.createElement("img");
          img.className = "search-thumb";
          img.src = url(item.img);
          img.alt = "";
          img.loading = "lazy";
          a.appendChild(img);
        }
        var text = document.createElement("span");
        text.className = "search-result-text";
        var title = document.createElement("span");
        title.className = "search-result-title";
        title.textContent = item.title + (item.badge ? " (" + item.badge + ")" : "");
        var meta = document.createElement("span");
        meta.className = "search-result-meta";
        meta.textContent = [item.subtitle, item.meta].filter(Boolean).join(" · ");
        text.appendChild(title);
        text.appendChild(meta);
        a.appendChild(text);
        a.addEventListener("mouseenter", function () { setActive(i); });
        resultsBox.appendChild(a);
      });
      if (status) status.textContent = hits.length + " نتیجه پیدا شد.";
      setActive(0);
    }
    function resultEls() { return $$(".search-result", resultsBox); }
    function setActive(i) {
      var els = resultEls();
      if (!els.length) { activeIdx = -1; return; }
      activeIdx = ((i % els.length) + els.length) % els.length;
      els.forEach(function (el, j) {
        el.classList.toggle("is-active", j === activeIdx);
        el.setAttribute("aria-selected", j === activeIdx ? "true" : "false");
      });
      input.setAttribute("aria-activedescendant", els[activeIdx].id);
      els[activeIdx].scrollIntoView({ block: "nearest" });
    }
    function setOpen(open) {
      overlay.classList.toggle("is-open", open);
      overlay.setAttribute("aria-hidden", open ? "false" : "true");
      lockScroll(open);
      if (open) {
        lastFocus = document.activeElement;
        render(input.value);
        window.setTimeout(function () { input.focus(); input.select(); }, 30);
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      }
    }
    function isOpen() { return overlay.classList.contains("is-open"); }

    openers.forEach(function (btn) {
      btn.addEventListener("click", function () { setOpen(true); });
    });
    $$("[data-search-close]", overlay).forEach(function (el) {
      el.addEventListener("click", function () { setOpen(false); });
    });
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) setOpen(false);
    });
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") { event.preventDefault(); setActive(activeIdx + 1); }
      else if (event.key === "ArrowUp") { event.preventDefault(); setActive(activeIdx - 1); }
      else if (event.key === "Enter") {
        var els = resultEls();
        if (els.length && activeIdx >= 0) {
          event.preventDefault();
          window.location.href = els[activeIdx].href;
        }
      }
    });
    document.addEventListener("keydown", function (event) {
      if (isOpen()) {
        if (event.key === "Escape") setOpen(false);
        else trapTab(overlay, event);
        return;
      }
      var tag = document.activeElement && document.activeElement.tagName;
      var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" ||
                   (document.activeElement && document.activeElement.isContentEditable);
      if (!typing && ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault(); setOpen(true);
      }
    });
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    var triggers = $$("[data-lightbox]");
    if (!triggers.length) return;
    var box = $("[data-lightbox-overlay]");
    if (!box) return;
    var imgEl = $("[data-lightbox-img]", box);
    var captionEl = $("[data-lightbox-caption]", box);
    var counterEl = $("[data-lightbox-counter]", box);
    var prevBtn = $("[data-lightbox-prev]", box);
    var nextBtn = $("[data-lightbox-next]", box);
    if (!imgEl) return;

    var items = [];
    var current = 0;
    var lastFocus = null;

    function itemFrom(el) {
      var img = el.tagName === "IMG" ? el : $("img", el);
      var figure = el.closest ? el.closest("figure") : null;
      var figcaption = figure ? $("figcaption", figure) : null;
      var src = el.getAttribute("data-full") ||
                (el.tagName === "A" ? el.getAttribute("href") : null) ||
                (img ? (img.currentSrc || img.getAttribute("src")) : null);
      var caption = el.getAttribute("data-caption") ||
                    (figcaption ? figcaption.textContent.trim() : "") ||
                    (img ? (img.getAttribute("alt") || "") : "");
      /* data-full / href may be root-relative ("images/x.jpg", resolved
         against MUSEUM_BASE) or page-relative ("../images/x.jpg", kept). */
      var resolved = !src ? "" :
        (/^\.\.?\//.test(src) ? src : url(src));
      return {
        src: resolved,
        caption: caption,
        group: el.getAttribute("data-lightbox") || "default",
        trigger: el
      };
    }
    function show(i) {
      if (!items.length) return;
      current = ((i % items.length) + items.length) % items.length;
      var item = items[current];
      imgEl.src = item.src;
      imgEl.alt = item.caption || "";
      if (captionEl) captionEl.textContent = item.caption || "";
      if (counterEl) {
        counterEl.textContent = items.length > 1
          ? (current + 1) + " / " + items.length : "";
      }
      var multi = items.length > 1;
      if (prevBtn) prevBtn.hidden = !multi;
      if (nextBtn) nextBtn.hidden = !multi;
    }
    function setOpen(open) {
      box.classList.toggle("is-open", open);
      box.setAttribute("aria-hidden", open ? "false" : "true");
      lockScroll(open);
      if (open) {
        lastFocus = document.activeElement;
        var closeBtn = $("[data-lightbox-close]", box);
        if (closeBtn) closeBtn.focus();
      } else {
        imgEl.removeAttribute("src");
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }
    }
    function isOpen() { return box.classList.contains("is-open"); }

    triggers.forEach(function (el) {
      if (el.tagName !== "A" && el.tagName !== "BUTTON") {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "button");
      }
      function open() {
        var clicked = itemFrom(el);
        items = triggers.map(itemFrom).filter(function (it) {
          return it.group === clicked.group && it.src;
        });
        var idx = 0;
        items.forEach(function (it, i) { if (it.trigger === el) idx = i; });
        show(idx);
        setOpen(true);
      }
      el.addEventListener("click", function (event) {
        event.preventDefault(); open();
      });
      el.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault(); open();
        }
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(current + 1); });
    $$("[data-lightbox-close]", box).forEach(function (el) {
      el.addEventListener("click", function () { setOpen(false); });
    });
    box.addEventListener("click", function (event) {
      if (event.target === box) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (!isOpen()) return;
      if (event.key === "Escape") setOpen(false);
      else if (event.key === "ArrowLeft") {
        /* In RTL, "previous" visually sits on the right. */
        show(document.dir === "ltr" ? current - 1 : current + 1);
      } else if (event.key === "ArrowRight") {
        show(document.dir === "ltr" ? current + 1 : current - 1);
      } else trapTab(box, event);
    });
  }

  /* ---------- Archive / gallery filter helpers ----------
     Cards declare: data-era, data-season, data-status,
     data-title, data-search (optional extra keywords),
     data-order (numeric, for sorting).
     State: { era, season, status, query } — "all"/"" means no filter. */
  function itemMatches(el, state) {
    state = state || {};
    function ok(key, attr) {
      var want = state[key];
      if (!want || want === "all") return true;
      return (el.getAttribute(attr) || "") === String(want);
    }
    if (!ok("era", "data-era")) return false;
    if (!ok("season", "data-season")) return false;
    if (!ok("status", "data-status")) return false;
    if (state.query) {
      var haystack = (el.getAttribute("data-search") || "") + " " +
                     (el.getAttribute("data-title") || "") + " " +
                     (el.textContent || "");
      if (!matchesQuery(haystack, state.query)) return false;
    }
    return true;
  }
  function applyFilters(options) {
    options = options || {};
    var items = $$(options.itemSelector || "[data-filter-item]");
    var state = options.state || {};
    var visible = 0;
    items.forEach(function (el) {
      var show = itemMatches(el, state);
      el.hidden = !show;
      if (show) visible++;
    });
    if (options.countEl) {
      options.countEl.textContent = visible + " مورد";
    }
    if (options.emptyEl) options.emptyEl.hidden = visible !== 0;
    return visible;
  }
  function sortItems(container, itemSelector, mode) {
    if (!container) return;
    var items = $$(itemSelector || "[data-filter-item]", container);
    items.sort(function (a, b) {
      if (mode === "title") {
        return normalizeText(a.getAttribute("data-title") || a.textContent)
          .localeCompare(normalizeText(b.getAttribute("data-title") || b.textContent), "fa");
      }
      var ao = parseFloat(a.getAttribute("data-order")) || 0;
      var bo = parseFloat(b.getAttribute("data-order")) || 0;
      return mode === "order-desc" ? bo - ao : ao - bo;
    });
    items.forEach(function (el) { container.appendChild(el); });
  }
  function bindChips(bar, attr, onChange) {
    if (!bar) return function () {};
    var chips = $$("[" + attr + "]", bar);
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          var on = c === chip;
          c.setAttribute("aria-pressed", on ? "true" : "false");
          c.classList.toggle("is-active", on);
        });
        if (onChange) onChange(chip.getAttribute(attr));
      });
    });
    return function reset() {
      chips.forEach(function (c, i) {
        c.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        c.classList.toggle("is-active", i === 0);
      });
    };
  }
  window.MuseumFilters = {
    normalizeText: normalizeText,
    matchesQuery: matchesQuery,
    itemMatches: itemMatches,
    applyFilters: applyFilters,
    sortItems: sortItems,
    bindChips: bindChips
  };
  window.MuseumNormalize = normalizeText;


  /* ---------- Canonical bilingual nav (v2 + 3D museum) ----------
     Reference nav: خانه/Home · دوره‌ها/Periods · کتابخانه/Library ·
     درباره ما/About · تماس با ما/Contact, plus the 3D museum entries
     موزه/Museum · تالارها/Halls · نمایشگاه‌ها/Exhibitions. Report
     shells still carry the old labels, so the nav is rebuilt at
     runtime from this one table (desktop + drawer) — no
     large-report re-upload. EN pages swap primary/sublabel;
     destinations are identical. */
  function isEnglish() {
    return /^en\b/i.test(document.documentElement.lang || "") ||
           document.documentElement.dir === "ltr";
  }
  var NAV_ITEMS = [
    { fa: "خانه",        en: "Home",        path: "",               home: true },
    { fa: "موزه",        en: "Museum",      path: "museum/",        museum: true },
    { fa: "تالارها",     en: "Halls",       path: "museum/",        halls: true },
    { fa: "نمایشگاه‌ها", en: "Exhibitions", path: "archive/",       exhibitions: true },
    { fa: "دوره‌ها",     en: "Periods",     path: "eras/",          eras: true },
    { fa: "کتابخانه",    en: "Library",     path: "sources/" },
    { fa: "درباره ما",   en: "About",       path: "about/" },
    { fa: "تماس با ما",  en: "Contact",     path: "about/#contact", contact: true }
  ];
  /* 3D museum halls — ids are the ?hall= contract with /museum/.
     Library/gallery sit on the upper floors (elevator teleport in
     the 3D scene), hence the floor hint. No dates are stated here. */
  var HALL_ITEMS = [
    { id: "prehistory",   fa: "پیشاتاریخ",       en: "Prehistory" },
    { id: "ancient",      fa: "تمدن‌های باستان", en: "Ancient Civilizations" },
    { id: "classical",    fa: "جهان کلاسیک",     en: "Classical World" },
    { id: "medieval",     fa: "قرون میانه",      en: "Middle Ages" },
    { id: "modern",       fa: "دوران جدید",      en: "Modern Age" },
    { id: "contemporary", fa: "دوران معاصر",     en: "Contemporary" },
    { id: "library",      fa: "کتابخانه",        en: "Library",
      floor_fa: "طبقه دوم", floor_en: "Floor 2" },
    { id: "gallery",      fa: "گالری",           en: "Gallery",
      floor_fa: "طبقه سوم", floor_en: "Floor 3" }
  ];
  function hallHref(hall) { return url("museum/?hall=" + hall.id); }
  function navHref(item) {
    if (item.home && isEnglish()) return url("en/");
    return url(item.path);
  }
  function navIsActive(item) {
    if (!window.location) return false;
    var here = normalizePath(window.location.pathname);
    var target;
    try { target = normalizePath(new URL(navHref(item), window.location.href).pathname); }
    catch (e) { return false; }
    if (item.contact) return here === target && window.location.hash === "#contact";
    if (item.home) return here === target;
    /* موزه and تالارها share /museum/: تالارها is the mega-menu
       trigger and lights up only for a ?hall= deep link. */
    if (item.halls) {
      return here === target && /[?&]hall=/.test(window.location.search || "");
    }
    if (item.museum) {
      return here === target && !/[?&]hall=/.test(window.location.search || "");
    }
    if (item.path === "about/" && window.location.hash === "#contact") return false;
    return here.indexOf(target) === 0;
  }
  function buildNavLink(item) {
    var en = isEnglish();
    var a = document.createElement("a");
    a.className = "nav-link";
    a.href = navHref(item);
    if (item.home) a.setAttribute("data-nav-home", "");
    if (item.museum) a.setAttribute("data-nav-museum", "");
    if (item.halls) a.setAttribute("data-nav-halls", "");
    if (item.exhibitions) a.setAttribute("data-nav-exhibitions", "");
    if (item.eras) a.setAttribute("data-nav-eras", "");
    if (item.contact) a.setAttribute("data-nav-contact", "");
    var primary = document.createElement("span");
    primary.className = "nav-fa";
    primary.textContent = en ? item.en : item.fa;
    var sub = document.createElement("span");
    sub.className = "nav-en";
    sub.setAttribute("lang", en ? "fa" : "en");
    sub.textContent = en ? item.fa : item.en;
    a.appendChild(primary);
    a.appendChild(sub);
    if (navIsActive(item)) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
    return a;
  }
  function initNavEnhance() {
    [".main-nav", ".drawer-nav"].forEach(function (sel) {
      var nav = $(sel);
      if (!nav) return;
      while (nav.firstChild) nav.removeChild(nav.firstChild);
      NAV_ITEMS.forEach(function (item) { nav.appendChild(buildNavLink(item)); });
    });
  }

  /* ---------- Mega menus + drawer sub-links ----------
     تالارها/Halls panel + drawer links come from HALL_ITEMS above
     (deep links museum/?hall=<id>); دوره‌ها/Periods panel + drawer
     links are built from window.MUSEUM_DATA.eras. Era fields relied on:
     id, fa, en, img, range_fa, status, url, accent. There is NO
     intro field in the data, so no intro line is invented; if an
     intro_fa/intro_en/intro field ever appears it is shown. */
  function eraList() {
    var data = window.MUSEUM_DATA;
    return (data && data.eras) || [];
  }
  function eraHref(era) { return url(era.url || ("eras/" + era.id + "/")); }
  /* Shared mega-panel behaviour (دوره‌ها eras + تالارها halls):
     hover/focus opens on hoverable desktops, click toggles (the
     index page stays reachable via the panel footer link, so
     navigation is never trapped), Esc/outside click closes, and
     opening one panel closes the other. */
  var megaPanels = [];
  function attachMegaMenu(link, panel) {
    var chevron = document.createElement("span");
    chevron.className = "nav-chevron";
    chevron.setAttribute("aria-hidden", "true");
    chevron.textContent = "▾";
    link.appendChild(chevron);

    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", panel.id);

    var open = false;
    var closeTimer = null;
    function setOpen(next) {
      open = !!next;
      if (open) {
        megaPanels.forEach(function (other) {
          if (other !== api) other.close();
        });
      }
      panel.classList.toggle("is-open", open);
      link.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function scheduleClose() {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(function () { setOpen(false); }, 160);
    }
    function cancelClose() { window.clearTimeout(closeTimer); }
    var hoverable = false;
    try { hoverable = window.matchMedia("(hover: hover) and (min-width: 1025px)").matches; }
    catch (e) { hoverable = false; }

    if (hoverable) {
      [link, panel].forEach(function (el) {
        el.addEventListener("mouseenter", function () { cancelClose(); setOpen(true); });
        el.addEventListener("mouseleave", scheduleClose);
      });
    }
    link.addEventListener("focus", function () { if (hoverable) setOpen(true); });
    link.addEventListener("click", function (event) {
      event.preventDefault();
      cancelClose();
      setOpen(!open);
    });
    panel.addEventListener("focusout", function (event) {
      if (!panel.contains(event.relatedTarget) && event.relatedTarget !== link) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (open && !panel.contains(event.target) && !link.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (open && event.key === "Escape") { setOpen(false); link.focus(); }
    });

    var api = { close: function () { cancelClose(); setOpen(false); } };
    megaPanels.push(api);
    return api;
  }

  function initMegaMenu() {
    var en = isEnglish();
    var eras = eraList();
    var header = $(".site-header");

    /* Mobile drawer: hall sub-links under تالارها/Halls, each a
       deep link into the 3D museum hall. */
    var drawerHallsLink = $(".drawer-nav [data-nav-halls]");
    if (drawerHallsLink && !$(".drawer-hall-links")) {
      var hallSub = document.createElement("div");
      hallSub.className = "drawer-era-links drawer-hall-links";
      HALL_ITEMS.forEach(function (hall) {
        var a = document.createElement("a");
        a.className = "drawer-era-link drawer-hall-link";
        a.href = hallHref(hall);
        a.setAttribute("data-hall", hall.id);
        var name = document.createElement("span");
        name.textContent = en ? hall.en : hall.fa;
        a.appendChild(name);
        var floor = en ? hall.floor_en : hall.floor_fa;
        if (floor) {
          var floorEl = document.createElement("span");
          floorEl.className = "drawer-era-range";
          floorEl.textContent = floor;
          a.appendChild(floorEl);
        }
        hallSub.appendChild(a);
      });
      drawerHallsLink.parentNode.insertBefore(hallSub, drawerHallsLink.nextSibling);
    }

    /* Mobile drawer: era sub-links under دوره‌ها/Periods */
    var drawerLink = $(".drawer-nav [data-nav-eras]");
    if (eras.length && drawerLink && !$(".drawer-era-links:not(.drawer-hall-links)")) {
      var sub = document.createElement("div");
      sub.className = "drawer-era-links";
      eras.forEach(function (era) {
        var a = document.createElement("a");
        a.className = "drawer-era-link" + (era.id ? " era-" + era.id : "");
        a.href = eraHref(era);
        if (era.img) {
          var img = document.createElement("img");
          img.src = url(era.img);
          img.alt = "";
          img.loading = "lazy";
          a.appendChild(img);
        }
        var name = document.createElement("span");
        name.textContent = en ? (era.en || era.fa || "") : (era.fa || era.en || "");
        a.appendChild(name);
        if (!en && era.range_fa) {
          var range = document.createElement("span");
          range.className = "drawer-era-range";
          range.textContent = era.range_fa;
          a.appendChild(range);
        }
        sub.appendChild(a);
      });
      drawerLink.parentNode.insertBefore(sub, drawerLink.nextSibling);
    }

    if (!header) return;

    /* Desktop halls mega panel attached to the تالارها/Halls link.
       Text-only items: no hall artwork exists, and era images are
       not reused as if they were hall pictures. */
    var hallsLink = $(".main-nav [data-nav-halls]");
    if (hallsLink && !$(".mega-menu--halls", header)) {
      var hallsPanel = document.createElement("div");
      hallsPanel.className = "mega-menu mega-menu--halls";
      hallsPanel.id = "museum-halls-menu";
      hallsPanel.setAttribute("role", "region");
      hallsPanel.setAttribute("aria-label", en ? "Museum halls" : "تالارهای موزه");
      var hallsGrid = document.createElement("div");
      hallsGrid.className = "mega-grid";
      HALL_ITEMS.forEach(function (hall) {
        var item = document.createElement("a");
        item.className = "mega-item mega-hall-item";
        item.href = hallHref(hall);
        item.setAttribute("data-hall", hall.id);
        var text = document.createElement("span");
        text.className = "mega-item-text";
        var name = document.createElement("span");
        name.className = "mega-name";
        name.textContent = en ? hall.en : hall.fa;
        text.appendChild(name);
        var otherEl = document.createElement("span");
        otherEl.className = en ? "mega-range" : "mega-name-en";
        otherEl.setAttribute("lang", en ? "fa" : "en");
        otherEl.textContent = en ? hall.fa : hall.en;
        text.appendChild(otherEl);
        var floor = en ? hall.floor_en : hall.floor_fa;
        if (floor) {
          var floorEl = document.createElement("span");
          floorEl.className = "mega-range";
          floorEl.textContent = floor;
          text.appendChild(floorEl);
        }
        item.appendChild(text);
        hallsGrid.appendChild(item);
      });
      hallsPanel.appendChild(hallsGrid);
      var hallsFoot = document.createElement("div");
      hallsFoot.className = "mega-foot";
      var enter = document.createElement("a");
      enter.className = "mega-all";
      enter.href = url("museum/");
      enter.textContent = en ? "Enter the museum" : "ورود به موزه";
      hallsFoot.appendChild(enter);
      hallsPanel.appendChild(hallsFoot);
      header.appendChild(hallsPanel);
      attachMegaMenu(hallsLink, hallsPanel);
    }

    /* Desktop era mega panel attached to the دوره‌ها/Periods link */
    var link = $(".main-nav [data-nav-eras]");
    if (!eras.length || !link || $(".mega-menu--eras", header)) return;

    var panel = document.createElement("div");
    panel.className = "mega-menu mega-menu--eras";
    panel.id = "museum-mega-menu";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", en ? "Historical periods" : "دوره‌های تاریخی");
    var grid = document.createElement("div");
    grid.className = "mega-grid";
    eras.forEach(function (era) {
      var item = document.createElement("a");
      item.className = "mega-item" + (era.id ? " era-" + era.id : "");
      item.href = eraHref(era);
      if (era.accent) item.style.setProperty("--accent", era.accent);
      if (era.img) {
        var img = document.createElement("img");
        img.src = url(era.img);
        img.alt = "";
        img.loading = "lazy";
        item.appendChild(img);
      }
      var text = document.createElement("span");
      text.className = "mega-item-text";
      var name = document.createElement("span");
      name.className = "mega-name";
      name.textContent = en ? (era.en || era.fa || "") : (era.fa || era.en || "");
      text.appendChild(name);
      var other = en ? era.fa : era.en;
      if (other) {
        var otherEl = document.createElement("span");
        otherEl.className = en ? "mega-range" : "mega-name-en";
        otherEl.setAttribute("lang", en ? "fa" : "en");
        otherEl.textContent = other;
        text.appendChild(otherEl);
      }
      if (!en && era.range_fa) {
        var range = document.createElement("span");
        range.className = "mega-range";
        range.textContent = era.range_fa;
        text.appendChild(range);
      }
      var intro = en ? (era.intro_en || era.intro) : (era.intro_fa || era.intro);
      if (intro) {
        var introEl = document.createElement("span");
        introEl.className = "mega-intro";
        introEl.textContent = intro;
        text.appendChild(introEl);
      }
      if (era.status === "soon") {
        var soon = document.createElement("span");
        soon.className = "mega-soon";
        soon.textContent = en ? "Coming soon" : "به‌زودی";
        text.appendChild(soon);
      }
      item.appendChild(text);
      grid.appendChild(item);
    });
    panel.appendChild(grid);
    var foot = document.createElement("div");
    foot.className = "mega-foot";
    var all = document.createElement("a");
    all.className = "mega-all";
    all.href = url("eras/");
    all.textContent = en ? "All periods" : "مشاهده‌ی همه‌ی دوره‌ها";
    foot.appendChild(all);
    panel.appendChild(foot);
    header.appendChild(panel);
    attachMegaMenu(link, panel);
  }

  /* ---------- Era band: arrows + selectable detail ----------
     Node links keep navigating; hover/focus selects the node and
     updates .era-detail. The HTML-provided default detail (with
     its richer copy) is restored for the default era. */
  function initEraBand() {
    $$(".era-band").forEach(function (band) {
      var strip = $(".era-strip", band);
      if (!strip) return;
      var en = isEnglish();
      var rtl = document.documentElement.dir !== "ltr";

      if (!$(".era-arrows", band)) {
        var arrows = document.createElement("div");
        arrows.className = "era-arrows";
        [[-1, en ? "Previous eras" : "دوره‌های قبلی", "m14 5-7 7 7 7"],
         [1, en ? "Next eras" : "دوره‌های بعدی", "m10 5 7 7-7 7"]].forEach(function (cfg) {
          var btn = document.createElement("button");
          btn.className = "era-arrow";
          btn.type = "button";
          btn.setAttribute("data-era-scroll", String(cfg[0]));
          btn.setAttribute("aria-label", cfg[1]);
          btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2" aria-hidden="true"><path d="' + cfg[2] + '"/></svg>';
          arrows.appendChild(btn);
        });
        strip.parentNode.insertBefore(arrows, strip);
      }
      $$("[data-era-scroll]", band).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var dir = parseFloat(btn.getAttribute("data-era-scroll")) || 1;
          var step = Math.max(240, strip.clientWidth * 0.7);
          strip.scrollBy({
            left: dir * step * (rtl ? -1 : 1),
            behavior: reducedMotion ? "auto" : "smooth"
          });
        });
      });

      var nodes = $$(".era-node", strip);
      if (!nodes.length) return;
      var detail = $(".era-detail", band);
      if (!detail) {
        detail = document.createElement("div");
        detail.className = "era-detail";
        detail.setAttribute("aria-live", "polite");
        strip.parentNode.insertBefore(detail, strip.nextSibling);
      }
      var defaultNode = $(".era-node.is-active", strip) || nodes[0];
      var defaultEra = defaultNode.getAttribute("data-era") || "";
      var defaultHTML = detail.innerHTML;

      function reportCount(eraId) {
        var reports = (window.MUSEUM_DATA && window.MUSEUM_DATA.reports) || [];
        return reports.filter(function (r) { return r.era === eraId; }).length;
      }
      function select(node) {
        nodes.forEach(function (n) { n.classList.toggle("is-active", n === node); });
        var eraId = node.getAttribute("data-era") || "";
        detail.className = "era-detail" + (eraId ? " era-" + eraId : "");
        if (eraId && eraId === defaultEra && defaultHTML) {
          detail.innerHTML = defaultHTML;
          return;
        }
        var era = null;
        eraList().forEach(function (e) { if (e.id === eraId) era = e; });
        function nodeText(sel) {
          var el = $(sel, node);
          return el ? el.textContent.trim() : "";
        }
        var name = nodeText(".era-node-name") || nodeText(".era-node-fa") ||
                   (era ? (en ? era.en : era.fa) : "") || "";
        var other = nodeText(".era-node-en") || (era ? (en ? era.fa : era.en) : "") || "";
        var range = nodeText(".era-node-range") || (!en && era ? era.range_fa : "") || "";
        var badge = nodeText(".badge");
        var count = eraId ? reportCount(eraId) : 0;

        while (detail.firstChild) detail.removeChild(detail.firstChild);
        var p = document.createElement("p");
        var strong = document.createElement("strong");
        strong.textContent = name;
        p.appendChild(strong);
        var parts = [];
        if (other && other !== name) parts.push(other);
        if (range) parts.push(range);
        if (badge) parts.push(badge);
        if (count > 0) parts.push(en ? count + " reports ready" : count + " گزارش آماده");
        if (parts.length) p.appendChild(document.createTextNode(" · " + parts.join(" · ")));
        var href = node.getAttribute("href") || (era ? eraHref(era) : "");
        if (href) {
          p.appendChild(document.createTextNode(" "));
          var go = document.createElement("a");
          go.className = "card-link";
          go.href = href;
          go.textContent = en ? "Enter the era hall" : "ورود به تالار دوره";
          p.appendChild(go);
        }
        detail.appendChild(p);
      }
      nodes.forEach(function (node) {
        node.addEventListener("mouseenter", function () { select(node); });
        node.addEventListener("focus", function () { select(node); });
        if (node.tagName !== "A") {
          node.addEventListener("click", function () { select(node); });
        }
      });
    });
  }

  /* ---------- Homepage hero VFX: luminous dust + parallax ----------
     Decorative only (.hero-fx exists on the homepage). Skipped
     entirely under prefers-reduced-motion; dust pauses when the
     hero is offscreen or the tab is hidden; particle count and
     parallax scale down on small screens. */
  function initVfx() {
    var fx = $(".hero-fx");
    if (!fx || reducedMotion) return;
    var hero = fx.parentNode;
    var canvas = $(".hero-dust", fx);
    var small = Math.min(window.innerWidth, window.innerHeight) < 640;
    var visible = true;
    var raf = 0;

    /* Parallax: rAF-throttled, hero-local, subtle (±26px media). */
    function parallax() {
      raf = 0;
      if (!visible) return;
      var r = hero.getBoundingClientRect();
      var progress = Math.max(-1, Math.min(1, -r.top / Math.max(r.height, 1)));
      hero.style.setProperty("--hero-parallax", (progress * (small ? 12 : 26)).toFixed(1) + "px");
    }
    function onScroll() { if (!raf) raf = window.requestAnimationFrame(parallax); }
    window.addEventListener("scroll", onScroll, { passive: true });
    parallax();

    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var colors = ["242,213,155", "226,150,90", "127,208,200", "157,185,232", "201,163,224"];
    var motes = [];
    var W = 0, H = 0, running = false, last = 0;
    function seed() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = fx.clientWidth; H = fx.clientHeight;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = small ? 26 : 64;
      motes = [];
      for (var i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 0.7 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 5, vy: -(3 + Math.random() * 8),
          c: colors[i % colors.length],
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.1
        });
      }
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.vx * dt + Math.sin(t / 1600 * m.speed + m.phase) * 0.12;
        m.y += m.vy * dt;
        if (m.y < -6) { m.y = H + 6; m.x = Math.random() * W; }
        if (m.x < -6) m.x = W + 6;
        if (m.x > W + 6) m.x = -6;
        var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 900 * m.speed + m.phase));
        var g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
        g.addColorStop(0, "rgba(" + m.c + "," + (0.75 * tw).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + m.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      window.requestAnimationFrame(frame);
    }
    function setRunning(on) {
      if (on && !running) { running = true; last = 0; window.requestAnimationFrame(frame); }
      if (!on) running = false;
    }
    seed();
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(seed, 180);
    });
    document.addEventListener("visibilitychange", function () {
      setRunning(visible && !document.hidden);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        setRunning(visible && !document.hidden);
        if (visible) parallax();
      }, { threshold: 0.02 }).observe(hero);
    } else {
      setRunning(true);
    }
  }

  /* ---------- Boot ---------- */
  function init() {
    initNavEnhance();   /* canonical bilingual nav (incl. report shells) */
    initMegaMenu();
    initEraBand();
    initMenu();
    initScrollUi();
    initReveal();
    initAnchors();
    initActiveNav();
    initYear();
    initSearch();
    initLightbox();
    initVfx();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
