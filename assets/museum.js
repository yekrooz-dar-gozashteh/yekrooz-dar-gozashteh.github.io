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
    var links = $$(".main-nav .nav-link, .drawer-nav .nav-link");
    if (!links.length || !window.location) return;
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

  /* ---------- Boot ---------- */
  function init() {
    initMenu();
    initScrollUi();
    initReveal();
    initAnchors();
    initActiveNav();
    initYear();
    initSearch();
    initLightbox();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
