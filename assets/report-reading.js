/* Per-report config: window.RR_CONFIG set by the report page before this
   script. Every default below is the approved fire report (v16) behaviour,
   so a page without config renders exactly as before. */
window.__rrEn = document.documentElement.lang === 'en';
window.__rr = function (k, d) {
  var c = window.RR_CONFIG || {};
  return c[k] !== undefined ? c[k] : d;
};

/* یه روز در گذشته — Shared report reading system v2
   Continuous scroll, collapsible TOC, resume position, theme toggle.
   No content is created or removed; this only enhances the page. */
(function () {
  'use strict';
  var fa = function (n) {
    return window.__rrEn ? String(n) : String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  };
  var EN = window.__rrEn;
  function L(en, faText) { return EN ? en : faText; }

  /* ---- Theme toggle (same storage key as the homepage) ---- */
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light' : 'dark';
  }

  /* ---- TOC: real list visible by default (mobile + desktop).
     The toggle only collapses it on request; never an empty box. ---- */
  var toc = document.querySelector('nav.toc, .toc');
  if (toc) {
    if (!toc.id) toc.id = 'report-toc';
    var tocBtn = document.createElement('button');
    tocBtn.type = 'button';
    tocBtn.className = 'toc-toggle';
    tocBtn.setAttribute('aria-expanded', 'true');
    tocBtn.setAttribute('aria-controls', 'report-toc-list');
    tocBtn.innerHTML = '<span class="toc-toggle-label">' + L('Close', 'بستن') + '</span>' +
      '<span class="toc-chev" aria-hidden="true"></span>';
    var tocList = toc.querySelector('ol, ul');
    if (tocList && !tocList.id) tocList.id = 'report-toc-list';
    var tocH2 = toc.querySelector('h2');
    if (tocH2) {
      var tocHead = document.createElement('div');
      tocHead.className = 'rr-toc-head';
      tocH2.parentNode.insertBefore(tocHead, tocH2);
      tocHead.appendChild(tocH2);
      tocHead.appendChild(tocBtn);
    } else if (tocList) {
      toc.insertBefore(tocBtn, tocList);
    }
    tocBtn.addEventListener('click', function () {
      var collapsed = toc.classList.toggle('toc-collapsed');
      tocBtn.setAttribute('aria-expanded', String(!collapsed));
      tocBtn.querySelector('.toc-toggle-label').textContent =
        collapsed ? L('Show', 'نمایش') : L('Close', 'بستن');
    });
  }

  /* ---- Fixed reading bar: back to TOC / back to top ---- */
  var bar = document.createElement('div');
  bar.className = 'reading-bar bar-hidden';
  bar.innerHTML =
    '<button type="button" data-reading-toc>' + L('Contents', 'فهرست') + '</button>' +
    '<button type="button" data-reading-top aria-label="' + L('Back to top', 'بازگشت به بالا') + '">↑ ' + L('Top', 'بالا') + '</button>' +
    '<button type="button" class="bar-font" data-font-dec aria-label="' + L('Make text smaller', 'کوچک‌تر کردن متن') + '">A−</button>' +
    '<button type="button" class="bar-font" data-font-inc aria-label="' + L('Make text larger', 'بزرگ‌تر کردن متن') + '">A＋</button>' +
    '<span class="bar-progress" data-reading-progress aria-hidden="true">' + (EN ? '0%' : '۰٪') + '</span>' +
    '<button type="button" data-reading-theme></button>';
  document.body.appendChild(bar);
  bar.querySelector('[data-reading-toc]').addEventListener('click', function () {
    if (toc) toc.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  bar.querySelector('[data-reading-top]').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  var themeBtn = bar.querySelector('[data-reading-theme]');
  function paintThemeBtn() {
    var light = currentTheme() === 'light';
    themeBtn.textContent = light ? L('☾ Dark', '☾ تاریک') : L('☀ Light', '☀ روشن');
    themeBtn.setAttribute('aria-label',
      light ? L('Switch to dark theme', 'تغییر به حالت تاریک') : L('Switch to light theme', 'تغییر به حالت روشن'));
  }
  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('yekrooz-theme', next); } catch (e) {}
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ---- Reading progress (existing #bar element) ---- */
  var progress = document.getElementById('bar');
  function paintProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    progress.style.width = pct + '%';
  }

  /* ---- Save / resume reading position ---- */
  var storeKey = 'yekrooz-reading:' + location.pathname;
  var saveTimer = null;
  function savePosition() {
    try {
      if (window.scrollY > 600) {
        localStorage.setItem(storeKey, String(Math.round(window.scrollY)));
      } else {
        localStorage.removeItem(storeKey);
      }
    } catch (e) {}
  }
  window.addEventListener('scroll', function () {
    paintProgress();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(savePosition, 400);
  }, { passive: true });
  paintProgress();

  var saved = 0;
  try { saved = parseInt(localStorage.getItem(storeKey) || '0', 10) || 0; } catch (e) {}
  if (saved > 600 && !location.hash) {
    var banner = document.createElement('div');
    banner.className = 'resume-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML =
      '<span>' + L('Continue reading where you left off?', 'ادامه‌ی مطالعه از جایی که رها کرده بودی؟') + '</span>' +
      '<button type="button" data-resume>' + L('Continue', 'ادامه بده') + '</button>' +
      '<button type="button" class="resume-dismiss" data-resume-dismiss>' + L('Start over', 'از اول') + '</button>';
    /* Elam / Paleolithic Iran: the banner sits in the page flow right
       after the hero, never fixed over the heading or content being
       scrolled (mobile check 2026-12-22). Other reports unchanged. */
    var inFlow = document.body.classList.contains('rr-topic-elam') ||
      document.body.classList.contains('rr-topic-paleolithic-iran');
    var heroEl = inFlow ? document.querySelector('.hero') : null;
    if (heroEl) {
      banner.classList.add('resume-banner-inflow');
      heroEl.insertAdjacentElement('afterend', banner);
    } else {
      document.body.appendChild(banner);
    }
    banner.querySelector('[data-resume]').addEventListener('click', function () {
      window.scrollTo({ top: saved, behavior: 'smooth' });
      banner.remove();
    });
    banner.querySelector('[data-resume-dismiss]').addEventListener('click', function () {
      try { localStorage.removeItem(storeKey); } catch (e) {}
      banner.remove();
    });
  }

  /* ---- Lazy images below the fold (attributes only) ---- */
  var heroImg = document.querySelector('.hero-cover img');
  if (heroImg) { heroImg.loading = 'eager'; heroImg.fetchPriority = 'high'; }
  /* Elam / Paleolithic Iran: the first documentary image is eager too,
     never a blank area waiting on lazy load (issue #71). */
  if (document.body.classList.contains('rr-topic-elam') ||
      document.body.classList.contains('rr-topic-paleolithic-iran')) {
    var firstFig = document.querySelector('main figure img');
    if (firstFig) { firstFig.loading = 'eager'; firstFig.fetchPriority = 'high'; }
  }
  document.querySelectorAll('img:not([loading])').forEach(function (img, i) {
    if (i > 1) { img.loading = 'lazy'; img.decoding = 'async'; }
  });


  /* ---- Font size control (persisted) ---- */
  var scale = 1;
  try { scale = parseFloat(localStorage.getItem('yekrooz-font-scale')) || 1; } catch (e) {}
  scale = Math.min(1.3, Math.max(0.85, scale));
  function paintScale() {
    document.body.style.setProperty('--rr-scale', String(scale));
    try { localStorage.setItem('yekrooz-font-scale', String(scale)); } catch (e) {}
  }
  bar.querySelector('[data-font-inc]').addEventListener('click', function () {
    scale = Math.min(1.3, Math.round((scale + 0.07) * 100) / 100); paintScale();
  });
  bar.querySelector('[data-font-dec]').addEventListener('click', function () {
    scale = Math.max(0.85, Math.round((scale - 0.07) * 100) / 100); paintScale();
  });
  paintScale();

  /* ---- Reading-time chip in the hero meta (derived, ~160 wpm) ---- */
  var meta = document.querySelector('.hero-meta');
  var main = document.querySelector('main');
  if (meta && main && !meta.querySelector('[data-reading-time]')) {
    var words = (main.innerText || '').trim().split(/\s+/).length;
    var mins = Math.max(1, Math.round(words / 160));
    var chip = document.createElement('span');
    chip.setAttribute('data-reading-time', '');
    chip.innerHTML = EN ? 'Reading time: <b>about ' + mins + ' minutes</b>' : 'زمان مطالعه: <b>حدود ' + fa(mins) + ' دقیقه</b>';
    meta.appendChild(chip);
  }

  /* ---- Chapter prev/next navigation between sections ---- */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll('main section[id]'));
  sections.forEach(function (sec, i) {
    if (i === sections.length - 1) return;
    var nav = document.createElement('nav');
    nav.className = 'chapter-nav';
    nav.setAttribute('aria-label', L('Chapter navigation', 'ناوبری میان فصل‌ها'));
    var prev = sections[i - 1], next = sections[i + 1];
    function titleOf(el) {
      var h = el.querySelector('h2');
      return h ? h.textContent.trim() : '';
    }
    nav.innerHTML =
      (prev ? '<a class="prev" href="#' + prev.id + '">‹ ' + L('Previous chapter: ', 'فصل قبل: ') +
        titleOf(prev) + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="#' + next.id + '">' + L('Next chapter: ', 'فصل بعد: ') +
        titleOf(next) + ' ›</a>' : '');
    sec.appendChild(nav);
  });


  /* ---- v3: progress %, toolbar auto-hide, TOC current section,
     image lightbox, share, hero TOC button, gentle reveal ---- */
  var progressLabel = bar.querySelector('[data-reading-progress]');
  var lastY = window.scrollY;
  function paintBar() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.round(Math.min(100, Math.max(0, window.scrollY / max * 100))) : 0;
    if (progressLabel) progressLabel.textContent = EN ? pct + '%' : fa(pct) + '٪';
    var y = window.scrollY;
    /* Never over the hero or its start button: the bar stays hidden until
       the reader has scrolled well past the hero, then only reappears on
       scroll-up; reserved bottom space keeps the page end clear too. */
    if (y < 520) bar.classList.add('bar-hidden');
    else if (y > lastY + 6) bar.classList.add('bar-hidden');
    else if (y < lastY - 4) {
      bar.classList.remove('bar-hidden');
      clearTimeout(bar._idle);
      bar._idle = setTimeout(function () { bar.classList.add('bar-hidden'); }, 3200);
    }
    lastY = y;
  }
  window.addEventListener('scroll', paintBar, { passive: true });
  paintBar();

  /* Hero second action goes to the table of contents */
  var ghost = document.querySelector('.hero-cta .btn.ghost');
  if (ghost && toc) { ghost.setAttribute('href', '#report-toc'); ghost.textContent = L('Table of contents', 'فهرست مطالب'); }

  /* Current section in the TOC */
  if (toc && 'IntersectionObserver' in window) {
    var tocLinks = {};
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) {
      tocLinks[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(tocLinks).forEach(function (k) {
          tocLinks[k].removeAttribute('aria-current');
        });
        var link = tocLinks[en.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-18% 0px -68% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (sec) {
      spy.observe(sec);
    });
  }


  /* TOC jumps land exactly on the chapter, despite lazy-image
     layout shift during the smooth scroll */
  document.querySelectorAll('.toc a[href^="#"], .chapter-nav a[href^="#"]')
    .forEach(function (a) {
      a.addEventListener('click', function (e) {
        var target = document.getElementById(a.getAttribute('href').slice(1));
        if (!target) return;
        e.preventDefault();
        history.replaceState(null, '', a.getAttribute('href'));
        function go(behavior) {
          var y = target.getBoundingClientRect().top + window.scrollY - 96;
          window.scrollTo({ top: Math.max(0, y), behavior: behavior });
        }
        go('smooth');
        [850, 1600, 2600].forEach(function (ms) {
          setTimeout(function () {
            var y = target.getBoundingClientRect().top + window.scrollY - 96;
            if (Math.abs(window.scrollY - y) < 900) go('auto');
          }, ms);
        });
      });
    });

  /* Documentary image lightbox (real images, caption + credit kept) */
  var lightbox = document.createElement('div');
  lightbox.className = 'rr-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', L('Enlarge image', 'نمایش بزرگ تصویر'));
  lightbox.innerHTML = '<button type="button" class="rr-close" aria-label="' + L('Close', 'بستن') + '">✕</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(lightbox);
  var lbImg = lightbox.querySelector('img');
  var lbCap = lightbox.querySelector('figcaption');
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  lightbox.querySelector('.rr-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });
  document.querySelectorAll('main figure img, .hero-cover img').forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', L('Enlarge image: ', 'بزرگ‌نمایی تصویر: ') + (img.alt || ''));
    function open() {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      var fig = img.closest('figure');
      var cap = fig ? fig.querySelector('figcaption') : null;
      lbCap.textContent = cap ? cap.textContent.trim() : (img.alt || '');
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      lightbox.querySelector('.rr-close').focus();
    }
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  /* Real share action at the structured ending */
  var endnav = document.querySelector('.report-endnav');
  if (endnav && !endnav.querySelector('[data-share-report]')) {
    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.setAttribute('data-share-report', '');
    shareBtn.textContent = L('Share this report', 'اشتراک‌گذاری گزارش');
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () {
          shareBtn.textContent = L('Report link copied ✓', 'پیوند گزارش کپی شد ✓');
          setTimeout(function () { shareBtn.textContent = L('Share this report', 'اشتراک‌گذاری گزارش'); }, 2600);
        }).catch(function () {});
      }
    });
    endnav.appendChild(shareBtn);
  }

  /* Gentle reveal on scroll, respecting reduced motion */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Elam / Paleolithic Iran: band and cards are visible immediately,
     never hidden behind the reveal observer (issue #71). */
  var noReveal = document.body.classList.contains('rr-topic-elam') ||
    document.body.classList.contains('rr-topic-paleolithic-iran');
  if (!reduced && !noReveal && 'IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll(
      'main section > figure, main .scene, main .note, main .pull, main .card');
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('rr-in');
          ro.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) {
      el.classList.add('rr-reveal');
      ro.observe(el);
    });
  }

  /* Keep the Persian-digit helper available for future shared widgets. */
  window.__yekroozFa = fa;
})();

/* ---- v4: chosen reference style + subtle cinematic effects ----
   UI chrome only; no report content is created or removed. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EN = window.__rrEn;
  function L(en, faText) { return EN ? en : faText; }
  var weak = (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.connection && navigator.connection.saveData);

  var ICONS = {
    period: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>',
    sound: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.4 9.4 0 0 1 0 13"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    book: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>'
  };
  function icon(name) {
    return '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[name] + '</svg>';
  }

  /* Pill info bar: real report data only, icons, gold start button inside */
  var meta = document.querySelector('.hero-meta');
  var cta = document.querySelector('.hero-cta');
  if (meta) {
    var period = document.createElement('span');
    period.innerHTML = icon('period') + L('Period: ', 'دوره: ') + '<b>' +
      window.__rr('period', L('Paleolithic', 'پارینه‌سنگی')) + '</b>';
    meta.insertBefore(period, meta.firstChild);
    var names = ['calendar', 'film', 'sound', 'clock'];
    meta.querySelectorAll(':scope > span').forEach(function (span, i) {
      if (i === 0) return;
      span.insertAdjacentHTML('afterbegin', icon(names[i - 1] || 'clock'));
    });
    if (cta) {
      var primary = cta.querySelector('.btn:not(.ghost)');
      if (primary) {
        primary.innerHTML = icon('book') + L('Start reading', 'شروع مطالعه');
        var bar = document.createElement('div');
        bar.className = 'hero-cta';
        bar.appendChild(primary);
        meta.appendChild(bar);
      }
    }
  }

  /* On small screens the hero credit sits in flow, clear of the reading bar */
  var heroCap = document.querySelector('.hero-cover figcaption');
  var heroText = document.querySelector('.hero-grid > div');
  if (heroCap && heroText && window.innerWidth < 760) {
    heroCap.classList.add('hero-caption-inline');
    heroText.appendChild(heroCap);
  }

  /* «نمایش تصویر بزرگ» hint on exhibit figures (lightbox itself is above) */
  document.querySelectorAll('main figure').forEach(function (fig) {
    if (!fig.querySelector('img') || fig.querySelector('.rr-zoom')) return;
    var chip = document.createElement('span');
    chip.className = 'rr-zoom';
    chip.setAttribute('aria-hidden', 'true');
    chip.innerHTML = icon('zoom') + L('Enlarge image', 'نمایش تصویر بزرگ');
    fig.appendChild(chip);
  });

  /* Gentle hero parallax; off for reduced motion / weak devices */
  var heroImg = document.querySelector('.hero-cover img');
  var hero = document.querySelector('.hero');
  if (heroImg && hero && !reduced && !weak) {
    var ticking = false;
    function parallax() {
      ticking = false;
      var h = hero.offsetHeight || 1;
      var p = Math.min(1, Math.max(0, window.scrollY / h));
      heroImg.style.transform = 'translate3d(0,' + (-7 + p * 7).toFixed(2) + '%,0)';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  } else if (heroImg) {
    heroImg.style.transform = 'translate3d(0,-4%,0)';
  }

  /* Cinematic entrance for cards/sections, staggered lightly, once.
     Elam / Paleolithic Iran stay visible immediately (issue #71). */
  var noReveal = document.body.classList.contains('rr-topic-elam') ||
    document.body.classList.contains('rr-topic-paleolithic-iran');
  if (!reduced && !noReveal && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll(
      'main section[id], main .card, main .quiz .q, main ol.tl li, .nums, nav.toc');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('rr-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    els.forEach(function (el, i) {
      if (el.classList.contains('rr-reveal')) return;
      el.classList.add('rr-reveal');
      el.style.setProperty('--rr-d', String((i % 4) * 70) + 'ms');
      io.observe(el);
    });
  }
})();

/* ---- v5: faithful rebuild to Hamed's reference image ----
   Breadcrumb over the title, one-line subtitle (the rest of the original
   paragraph is preserved verbatim inside the first chapter), dark chapter
   title bars, split image/text cards, dark timeline strip, TOC title.
   No report content is deleted. */
(function () {
  'use strict';
  var FLAME = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2c1 3.2-1.6 4.6-2.9 6.2C7.7 9.9 7 11.4 7 13a5 5 0 0 0 10 0c0-1.2-.5-2.4-1.2-3.4-.4 1-1 1.7-1.9 2.2.3-2.9-.6-6.4-1.9-9.8z"/>' +
    '<path d="M12 22a3.4 3.4 0 0 1-3.4-3.4c0-1.5 1-2.6 1.9-3.7.6-.7 1.1-1.4 1.5-2.3.4.9.9 1.6 1.5 2.3.9 1.1 1.9 2.2 1.9 3.7A3.4 3.4 0 0 1 12 22z" opacity=".65"/></svg>';
  var LANDMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M2 11l10-7 10 7z"/></svg>';

  var heroText = document.querySelector('.hero-grid > div:first-child');
  var heroSub = document.querySelector('.hero-sub');

  /* Breadcrumb above the title, as in the reference */
  var crumb = document.querySelector('nav.breadcrumb');
  if (crumb && heroText) {
    var last = crumb.querySelector('li[aria-current]');
    var crumbLast = window.__rr('crumbLast', window.__rrEn ? 'The Conquest of Fire' : 'تسخیر آتش');
    if (last && crumbLast) last.textContent = crumbLast;
    heroText.insertBefore(crumb, heroText.firstChild);
  }

  /* One-line subtitle; remainder preserved in the first chapter */
  if (heroSub) {
    var full = heroSub.textContent.trim();
    var cut = full.indexOf('. ');
    if (cut > 0) {
      var rest = full.slice(cut + 2).trim();
      heroSub.textContent = full.slice(0, cut + 1);
      var reading = document.querySelector(
        window.__rr('heroRest', '#episode .reading'));
      if (reading && rest) {
        var p = document.createElement('p');
        p.className = 'lead rr-hero-rest';
        p.textContent = rest;
        reading.insertBefore(p, reading.firstChild);
      }
    }
    var flame = document.createElement('div');
    flame.className = 'rr-flame';
    flame.setAttribute('aria-hidden', 'true');
    flame.innerHTML = '<span></span>' +
      (window.__rr('bandIcon', 'flame') === 'flame' ? FLAME : LANDMARK) +
      '<span></span>';
    heroSub.insertAdjacentElement('afterend', flame);
  }

  /* TOC title as in the reference; ghost hero action lives in the TOC */
  var toc = document.querySelector('nav.toc');
  if (toc) {
    var tocH = toc.querySelector('h2');
    if (tocH) { toc.setAttribute('aria-label', tocH.textContent.trim()); tocH.textContent = window.__rrEn ? 'Table of contents' : 'فهرست مطالب'; }
    var ghost = document.querySelector('.hero-grid > .hero-cta .btn.ghost, .hero-cta .btn.ghost');
    if (ghost) { ghost.classList.add('rr-toc-ghost'); toc.appendChild(ghost); }
  }

  /* Chapter title bars + parchment bodies */
  document.querySelectorAll('main section[id]').forEach(function (sec) {
    var num = sec.querySelector(':scope > .sec-num');
    var h2 = sec.querySelector(':scope > h2');
    if (!h2 || sec.querySelector(':scope > .rr-secbar')) return;
    var bar = document.createElement('div');
    bar.className = 'rr-secbar';
    var ico = document.createElement('span');
    ico.className = 'rr-secbar-ico';
    ico.innerHTML = sec.id === 'timeline' ? FLAME : LANDMARK;
    bar.appendChild(ico);
    if (num) bar.appendChild(num);
    bar.appendChild(h2);
    var body = document.createElement('div');
    body.className = 'rr-secbody';
    while (sec.firstChild) body.appendChild(sec.firstChild);
    sec.appendChild(bar);
    sec.appendChild(body);
  });

  /* Intro split card uses the Qesem excavation photo, as in the reference;
     it is moved, not copied or deleted (scene 4 keeps its second figure) */
  var qesem = null;
  document.querySelectorAll('main figure img').forEach(function (img) {
    var splitAlt = window.__rr('splitAlt', 'کاوش درون غار قِسِم');
    if (splitAlt && !qesem && (img.alt || '').indexOf(splitAlt) > -1) qesem = img.closest('figure');
  });
  var epBody = document.querySelector(
    window.__rr('splitTarget', '#episode .rr-secbody'));
  if (qesem && epBody) {
    qesem.classList.add('rr-split-fig');
    epBody.insertBefore(qesem, epBody.firstChild);
  }

  /* First real figure of each chapter becomes the split image half */
  document.querySelectorAll('main .rr-secbody').forEach(function (body) {
    var fig = body.querySelector(':scope > figure, :scope > .reading figure, :scope > article figure');
    if (fig && !fig.classList.contains('rr-split-fig')) fig.classList.add('rr-split-fig');
  });

  /* Dark timeline strip */
  var tl = document.querySelector('ol.tl');
  if (tl && !tl.parentElement.classList.contains('rr-tl-strip')) {
    var strip = document.createElement('div');
    strip.className = 'rr-tl-strip';
    tl.parentNode.insertBefore(strip, tl);
    strip.appendChild(tl);
  }

  /* Episode stats strip sits after the intro chapter, not before the TOC */
  var nums = document.querySelector('main .nums');
  var episode = document.getElementById(window.__rr('statsAfter', 'episode'));
  if (nums && episode) episode.insertAdjacentElement('afterend', nums);
})();

/* ---- v6: approved concept blueprint (EXECUTION-BLUEPRINT.md) ----
   Hero meta as four icon items + two pill buttons, curved parchment
   timeline band with plaque, key-points and evidence cards. All data
   is the report's real data, derived from the page itself; the concept
   image's display numbers/texts are NOT copied. No content deleted. */
(function () {
  'use strict';
  var FLAME = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2c1 3.2-1.6 4.6-2.9 6.2C7.7 9.9 7 11.4 7 13a5 5 0 0 0 10 0c0-1.2-.5-2.4-1.2-3.4-.4 1-1 1.7-1.9 2.2.3-2.9-.6-6.4-1.9-9.8z"/>' +
    '<path d="M12 22a3.4 3.4 0 0 1-3.4-3.4c0-1.5 1-2.6 1.9-3.7.6-.7 1.1-1.4 1.5-2.3.4.9.9 1.6 1.5 2.3.9 1.1 1.9 2.2 1.9 3.7A3.4 3.4 0 0 1 12 22z" opacity=".65"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  var LIST = '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';
  var PLAY = '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 6 3.5-6 3.5z"/></svg>';

  var hero = document.querySelector('.hero');
  var heroText = document.querySelector('.hero-grid > div:first-child');
  var meta = document.querySelector('.hero-meta');
  if (!hero || !heroText || !meta) return;

  /* --- Meta: four real items, icon + gold label over bone value (D9/M5).
     The sound item leaves the hero row (blueprint has four items); the
     same real information stays in chapter 1's text. --- */
  var items = [];
  meta.querySelectorAll(':scope > span').forEach(function (span) {
    var t = span.textContent.replace(/\s+/g, ' ').trim();
    var ico = span.querySelector('svg');
    items.push({ span: span, text: t, ico: ico ? ico.outerHTML : '' });
  });
  function pick(match) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].text.indexOf(match) > -1) return items[i];
    }
    return null;
  }
  var EN = window.__rrEn;
  function L(en, faText) { return EN ? en : faText; }
  var period = pick(L('Period', 'دوره'));
  var published = pick(L('Published', 'انتشار'));
  var reading = pick(L('Reading time', 'زمان مطالعه'));
  function valueOf(item, strip) {
    if (!item) return '';
    var v = item.text;
    strip.forEach(function (s) { v = v.replace(s, ''); });
    return v.replace(/^[:：\s]+/, '').trim();
  }
  /* Fourth meta item: real documentary-image count from the report's
     own index strip (replaces the removed reel-duration item). */
  function docImages() {
    var nums = document.querySelectorAll('.nums .num');
    for (var i = 0; i < nums.length; i++) {
      var l = nums[i].querySelector('.l'), v = nums[i].querySelector('.v');
      if (l && v && (l.textContent.indexOf('تصویر واقعی') > -1 || /real (images|photographs)/i.test(l.textContent))) {
        var n = v.getAttribute('data-count') || v.textContent.trim();
        return EN ? n + ' real photographs' : n.replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' عکس واقعی';
      }
    }
    var seen = {}, n = 0;
    document.querySelectorAll('main figure img').forEach(function (img) {
      var src = img.getAttribute('src') || '';
      if (!src || src.indexOf('data:') !== 0) return;
      var key = src.length + ':' + src.slice(-80);
      if (!seen[key]) { seen[key] = true; n++; }
    });
    if (!n) return '';
    return EN ? n + ' real photographs' : String(n).replace(/[0-9]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' عکس واقعی';
  }
  var metaData = [
    { label: L('Period:', 'دوره:'), value: valueOf(period, ['دوره:', 'Period:']), ico: period && period.ico },
    { label: L('Published', 'انتشار'), value: valueOf(published, ['انتشار گزارش:', 'انتشار قسمت:',
      'انتشار مقدمه:', 'انتشار:', '، ساعت ۲۱:۰۰', 'Published:', 'Publication:']), ico: published && published.ico },
    { label: L('Reading time', 'زمان مطالعه'), value: valueOf(reading, ['زمان مطالعه:', 'Reading time:']), ico: reading && reading.ico },
    { label: L('Documentary images', 'تصاویر مستند'), value: docImages(), ico: '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="m5 19 5-5 3 3 3-3 3 3"/></svg>' }
  ];
  /* Preserve any other real hero-meta items (antiquity, place in the
     antiquity order, …) instead of dropping them in the rebuild. */
  items.forEach(function (it) {
    if (it === period || it === published || it === reading) return;
    if (!it.text || it.span.classList.contains('hero-cta')) return;
    var cut = it.text.indexOf(':');
    if (cut > 0 && cut < 60) {
      metaData.push({ label: it.text.slice(0, cut + 1),
        value: it.text.slice(cut + 1).trim(), ico: it.ico });
    } else {
      metaData.push({ label: '', value: it.text, ico: it.ico });
    }
  });
  metaData = metaData.filter(function (d) { return d.value; });
  var cta = meta.querySelector('.hero-cta');
  meta.innerHTML = '';
  metaData.forEach(function (d) {
    var s = document.createElement('span');
    s.className = 'rr-meta-item';
    s.innerHTML = '<span class="rr-meta-label">' + (d.play ? PLAY : (d.ico || '')) +
      d.label + '</span><b class="rr-meta-value"></b>';
    s.querySelector('.rr-meta-value').textContent = d.value;
    meta.appendChild(s);
  });

  /* --- Two pill buttons under the meta (D10/D11, M6/M7) --- */
  var actions = document.createElement('div');
  actions.className = 'rr-actions';
  var primary = cta ? cta.querySelector('.btn:not(.ghost)') : null;
  if (primary) actions.appendChild(primary);
  var ghost = document.querySelector('.rr-toc-ghost, .hero-cta .btn.ghost');
  if (ghost) {
    ghost.classList.remove('rr-toc-ghost');
    ghost.setAttribute('href', '#report-toc');
    ghost.innerHTML = LIST + L('Table of contents', 'فهرست مطالب');
    actions.appendChild(ghost);
  }
  heroText.appendChild(actions);

  if (document.querySelector('.rr-cats')) return; /* pre-rendered EN blocks: do not duplicate */
  /* --- Curved parchment timeline band + plaque (D12–D15) ---
     Four real stations derived from the report's own timeline list. */
  var stationDefs = window.__rr('stations', EN ? [
    { match: 'Wonderwerk', when: '~1,000,000 years ago', label: 'Wonderwerk Cave — the oldest secure evidence of burning' },
    { match: 'Gesher Benot Ya', when: '~780,000 years ago', label: 'Gesher Benot Ya‘aqov — the oldest evidence of cooking' },
    { match: 'Beeches Pit', when: '~400,000 years ago', label: 'Beeches Pit and Schöningen — the start of habitual use in Europe' },
    { match: 'Qesem', when: '~300,000 years ago', label: 'Qesem Cave — a central hearth and repeated use' }
  ] : [
    { match: 'واندرورک', when: '~۱٬۰۰۰٬۰۰۰ سال پیش', label: 'غار واندرورک — کهن‌ترین مدرک امن سوختن' },
    { match: 'گشر بنوت یعقوب', when: '~۷۸۰٬۰۰۰ سال پیش', label: 'گشر بنوت یعقوب — کهن‌ترین مدرک پخت غذا' },
    { match: 'بیچز پیت', when: '~۴۰۰٬۰۰۰ سال پیش', label: 'بیچز پیت و شونینگن — آغاز استفاده‌ی عادتی در اروپا' },
    { match: 'قِسِم', when: '~۳۰۰٬۰۰۰ سال پیش', label: 'غار قِسِم — اجاق مرکزی و استفاده‌ی مکرر' }
  ]);
  var bandTitle = window.__rr('bandTitle', L('Fire timeline', 'خط زمانی آتش'));
  var BANDICON = window.__rr('bandIcon', 'flame') === 'flame' ? FLAME :
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M2 11l10-7 10 7z"/></svg>';
  var tlItems = Array.prototype.slice.call(document.querySelectorAll('ol.tl > li'));
  var stations = stationDefs.filter(function (d) {
    return tlItems.some(function (li) { return li.textContent.indexOf(d.match) > -1; });
  });
  /* Reports whose timeline section is a plain list (no ol.tl) carry
     their real stations in RR_CONFIG; show those instead of an
     empty band (Neolithic Iran / Elam, FA+EN). */
  if (!stations.length && !tlItems.length) stations = stationDefs;
  var band = document.createElement('section');
  band.className = 'rr-band';
  band.setAttribute('aria-label', bandTitle);
  band.innerHTML = '<div class="rr-band-inner">' +
    '<div class="rr-plaque">' + BANDICON + '<span></span></div>' +
    '<ol class="rr-stations">' + stations.map(function (d) {
      return '<li><span class="rr-station-dot" aria-hidden="true"></span>' +
        '<b class="rr-station-when"></b><span class="rr-station-label"></span></li>';
    }).join('') + '</ol></div>';
  band.querySelector('.rr-plaque span').textContent = bandTitle;
  band.querySelectorAll('.rr-stations li').forEach(function (li, i) {
    li.querySelector('.rr-station-when').textContent = stations[i].when;
    li.querySelector('.rr-station-label').textContent = stations[i].label;
  });
  hero.insertAdjacentElement('afterend', band);

  /* --- Key points + evidence cards (D16/D17), real report content --- */
  var consensusLis = Array.prototype.slice.call(
    document.querySelectorAll('#consensus li'));
  function consensusPoint(match) {
    for (var i = 0; i < consensusLis.length; i++) {
      var t = consensusLis[i].textContent.replace(/\s+/g, ' ').trim();
      if (t.indexOf(match) > -1) return t.replace(/\s*\([^)]*\)\s*\.?$/, '.');
    }
    return '';
  }
  var points = window.__rr('keyPoints', EN ? [
    'Habitual use of fire came late',
    'The oldest evidence of cooking',
    'The central hearth of Qesem Cave'
  ] : [
    'استفاده‌ی عادتی از آتش دیر آمد',
    'کهن‌ترین مدرک پخت غذا',
    'اجاق مرکزی غار قِسِم'
  ]).map(function (m) { return consensusPoint(m) || m; })
    .filter(Boolean);

  var flintImg = null, flintCap = '';
  document.querySelectorAll('main figure img').forEach(function (img) {
    if (!flintImg && (img.alt || '').indexOf(
        window.__rr('evidenceImgAlt', L('burnt flint', 'سنگ چخماق سوخته'))) > -1) {
      flintImg = img;
      var fig = img.closest('figure');
      var cap = fig ? fig.querySelector('figcaption') : null;
      if (cap) {
        /* caption and credit are separate elements with no space between
           them in the source; join with a clear separator so they never
           run together («سال پیشعکس واقعی») */
        var capClone = cap.cloneNode(true);
        var credit = capClone.querySelector('.credit');
        var creditText = credit ? credit.textContent.replace(/\s+/g, ' ').trim() : '';
        if (credit) credit.remove();
        var capText = capClone.textContent.replace(/\s+/g, ' ').trim();
        flintCap = creditText ? capText + ' — ' + creditText : capText;
      }
    }
  });

  var cards = document.createElement('div');
  cards.className = 'rr-cards';
  cards.innerHTML =
    '<article class="rr-card rr-card-key">' +
      '<h2 class="rr-card-title">' + BANDICON + L('Key points', 'نکات کلیدی') + '</h2>' +
      '<ul class="rr-points">' + points.map(function () {
        return '<li>' + CHECK + '<span></span></li>';
      }).join('') + '</ul></article>' +
    '<article class="rr-card rr-card-evidence">' +
      '<div class="rr-evidence-text">' +
        '<h2 class="rr-card-title">' + L('Historical evidence', 'شواهد تاریخی') + '</h2>' +
        '<p class="rr-evidence-lead"></p>' +
        '<p class="rr-evidence-cap"></p>' +
        '<a class="rr-evidence-link" href="' +
        window.__rr('evidenceLink', '#keepers') + '">' + L('View details →', 'مشاهده جزئیات ←') + '</a>' +
      '</div>' +
      '<figure class="rr-evidence-fig"><img alt=""></figure>' +
    '</article>';
  cards.querySelectorAll('.rr-points li span').forEach(function (s, i) {
    s.textContent = points[i];
  });
  cards.querySelector('.rr-evidence-lead').textContent =
    window.__rr('evidenceLead', EN ? ['The central hearth of Qesem Cave',
      'The oldest evidence of cooking'] : ['اجاق مرکزی غار قِسِم',
      'کهن‌ترین مدرک پخت غذا'])
      .map(function (m) { return consensusPoint(m) || m; })
      .filter(Boolean).join(' ');
  cards.querySelector('.rr-evidence-cap').textContent = flintCap;
  if (flintImg) {
    var evImg = cards.querySelector('.rr-evidence-fig img');
    evImg.src = flintImg.currentSrc || flintImg.src;
    evImg.alt = flintImg.alt || '';
    evImg.loading = (document.body.classList.contains('rr-topic-elam') ||
      document.body.classList.contains('rr-topic-paleolithic-iran'))
      ? 'eager' : 'lazy';
    evImg.decoding = 'async';
  }
  band.insertAdjacentElement('afterend', cards);

  /* Gentle entrance for the new blocks, respecting reduced motion.
     Elam / Paleolithic Iran: band and cards visible at first paint,
     never hidden behind the observer (issue #71). */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var noReveal = document.body.classList.contains('rr-topic-elam') ||
    document.body.classList.contains('rr-topic-paleolithic-iran');
  if (!reduced && !noReveal && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('rr-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    [band, cards].forEach(function (el) { el.classList.add('rr-reveal'); io.observe(el); });
  }
})();

/* v6 fix: hero credit back over the image on mobile (small, in the
   figure), not a large box in the text flow between meta and buttons */
(function () {
  'use strict';
  var cap = document.querySelector('.hero-caption-inline');
  var fig = document.querySelector('.hero-cover figure');
  if (cap && fig) { cap.classList.remove('hero-caption-inline'); fig.appendChild(cap); }
})();

/* ---- v7: circular emblem + category cards (Hamed's two fixes) ----
   1) Watermark: the source file is a wide banner; cropping it to a
      circle with object-fit distorted the emblem (triangular on his
      phone). Swap every watermark instance to the dedicated circular
      emblem file, with the original as fallback.
   2) Sections side by side like homepage cards: the fire story,
      era explanations, images, sites & sources (plus quiz) are
      separate categories; choosing one shows only that part, «همه
      بخش‌ها» brings everything back. Nothing is deleted. */
(function () {
  'use strict';

  /* 1) Circular emblem everywhere the watermark appears */
  document.querySelectorAll('img.brand-logo, .yekrooz-home-bar .brand img')
    .forEach(function (img) {
      var original = img.getAttribute('src');
      img.addEventListener('error', function once() {
        img.removeEventListener('error', once);
        if (original) img.src = original;
      });
      img.src = (window.__rrEn ? '../../' : '../') + 'images/logo-emblem.svg';
      img.removeAttribute('width');
      img.removeAttribute('height');
    });

  /* 2) Category cards */
  var main = document.querySelector('main');
  var cards = document.querySelector('.rr-cards');
  if (!main || !cards) return;

  var CATS = window.__rr('cats', window.__rrEn ? [
    { id: 'all', title: 'All sections', desc: 'The whole report, in order', sections: null },
    { id: 'story', title: 'The story', desc: 'The episode, station by station', sections: ['episode', 'scenes'] },
    { id: 'era', title: 'About the era', desc: 'Timeline, evidence and the simultaneous world',
      sections: ['timeline', 'how', 'changed', 'world', 'consensus', 'reference', 'disputes', 'meanwhile'] },
    { id: 'images', title: 'Images', desc: 'The documentary archive and real photographs', sections: ['archive'] },
    { id: 'sources', title: 'Sites and sources', desc: 'Research sources and direct links', sections: ['sources'] },
    { id: 'books', title: 'Books of this episode', desc: 'Books of the world and Iran, with covers', sections: ['books'] },
    { id: 'quiz', title: 'Quiz', desc: 'Fact or myth?', sections: ['quiz'] }
  ] : [
    { id: 'all', title: 'همه بخش‌ها', desc: 'کل گزارش، به ترتیب',
      sections: null },
    { id: 'story', title: 'داستان آتش', desc: 'پنج ایستگاه، از اخگر تا نیزه',
      sections: ['episode', 'scenes'] },
    { id: 'era', title: 'توضیحات دوره', desc: 'خط زمانی، شواهد و جهان هم‌زمان',
      sections: ['timeline', 'how', 'keepers', 'world', 'consensus', 'reference'] },
    { id: 'images', title: 'تصاویر', desc: 'آرشیو مستندات و عکس‌های واقعی',
      sections: ['archive'] },
    { id: 'sources', title: 'سایت‌ها و منابع', desc: 'منابع پژوهشی و لینک‌های مستقیم',
      sections: ['sources'] },
    { id: 'books', title: 'کتاب‌های این قسمت', desc: 'کتاب‌های جهان و ایران با جلد',
      sections: ['books'] },
    { id: 'quiz', title: 'آزمون', desc: 'حقیقت یا افسانه؟',
      sections: ['quiz'] }
  ]);
  var ICONS = {
    all: '<path d="M4 5h16M4 12h16M4 19h16"/>',
    story: '<path d="M12 3c1 2.6-1.4 4-2.4 5.4C8.7 9.6 8 10.8 8 12.2a4 4 0 0 0 8 0c0-1-.3-1.9-1-2.7-.3.8-.8 1.4-1.5 1.8.2-2.4-.5-5.3-1.5-8.3z"/><path d="M5 21h14"/>',
    era: '<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M2 11l10-7 10 7z"/>',
    images: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="m5 19 5-5 3 3 3-3 3 3"/>',
    sources: '<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h13"/>',
    books: '<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h13"/><path d="M9 8h6"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12.5V14M12 17.5h.01"/>'
  };
  function icon(id) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true">' + ICONS[id] + '</svg>';
  }

  /* Tag every report section (and the stats strip) with its category */
  var sectionCat = {};
  CATS.forEach(function (c) {
    (c.sections || []).forEach(function (id) { sectionCat[id] = c.id; });
  });
  var tagged = [];
  main.querySelectorAll(':scope > section[id]').forEach(function (sec) {
    var cat = sectionCat[sec.id];
    if (cat) { sec.setAttribute('data-rr-cat', cat); tagged.push(sec); }
  });
  /* Images category = full gallery of every documentary photo.
     Cause of the one-image bug: the category only showed the
     archive section, which holds a single photo, while the other
     13 real photos live inside the chapters and were hidden by
     the filter. Build a gallery of clones of all chapter figures
     (caption + credit kept, uncropped); shown only in the images
     category so «همه بخش‌ها» never duplicates them. */
  var gallery = null, galleryCount = 0;
  var archiveSec = main.querySelector(':scope > section#archive');
  /* If the archive section already holds every documentary figure
     (intro report), it IS the full gallery; building a clone gallery
     would duplicate all photos on screen. Fire archive holds one
     figure, so its clone gallery is still built. */
  var archiveFigs = archiveSec ?
    archiveSec.querySelectorAll('figure img').length : 0;
  var uniqueFigs = {}, uniqueCount = 0;
  main.querySelectorAll(':scope > section[id] figure img').forEach(
    function (img) {
      var src = img.getAttribute('src') || '';
      var key = src.length + ':' + src.slice(-80);
      if (src && !uniqueFigs[key]) { uniqueFigs[key] = true; uniqueCount++; }
    });
  if (archiveSec && archiveFigs < uniqueCount) {
    gallery = document.createElement('section');
    gallery.id = 'report-gallery';
    gallery.className = 'rr-gallery';
    gallery.setAttribute('data-rr-cat', 'images');
    gallery.hidden = true;
    var seen = {};
    var grid = document.createElement('div');
    grid.className = 'rr-gallery-grid';
    main.querySelectorAll(':scope > section[id] figure').forEach(function (fig) {
      var img = fig.querySelector('img');
      if (!img) return;
      var src = img.getAttribute('src') || '';
      var key = src.length + ':' + src.slice(-80);
      if (seen[key]) return;
      seen[key] = true;
      var clone = fig.cloneNode(true);
      clone.removeAttribute('id');
      clone.className = 'rr-gallery-item';
      var cimg = clone.querySelector('img');
      if (cimg) {
        cimg.loading = 'lazy';
        cimg.setAttribute('tabindex', '0');
        cimg.setAttribute('role', 'button');
        cimg.setAttribute('aria-label', (window.__rrEn ? 'Enlarge image: ' : 'بزرگ‌نمایی تصویر: ') + (cimg.alt || ''));
        /* reuse the original figure's lightbox handler */
        cimg.addEventListener('click', function () { img.click(); });
        cimg.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); }
        });
      }
      grid.appendChild(clone);
      galleryCount++;
    });
    var faNum = function (n) {
      return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
    };
    gallery.innerHTML = window.__rrEn
      ? '<h2 class="rr-gallery-title">Documentary image gallery</h2>' +
        '<p class="rr-gallery-sub">All ' + galleryCount +
        ' real photographs of the report, complete and uncropped, with captions and credits; ' +
        'tap any photograph to enlarge it.</p>'
      : '<h2 class="rr-gallery-title">گالری تصاویر مستند</h2>' +
        '<p class="rr-gallery-sub">هر ' + faNum(galleryCount) +
        ' عکس واقعی گزارش، کامل و بدون برش، با زیرنویس و اعتبار؛ ' +
        'برای نمایش بزرگ روی هر عکس بزنید.</p>';
    gallery.appendChild(grid);
    archiveSec.insertAdjacentElement('beforebegin', gallery);
    tagged.push(gallery);
  }

  var nums = main.querySelector(':scope > .nums, .nums');
  if (nums) { nums.setAttribute('data-rr-cat', 'story'); tagged.push(nums); }
  if (!tagged.length) return;

  var staticCats = document.querySelector('.rr-cats');
  if (staticCats) { /* pre-rendered EN section nav: wire its buttons, build no duplicate */
    var sBtns = staticCats.querySelectorAll('button[data-cat]');
    sBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var secs = (b.getAttribute('data-sections') || '').split(',').filter(Boolean);
        sBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        main.querySelectorAll(':scope > section[id]').forEach(function (sec) {
          sec.hidden = secs.length > 0 && secs.indexOf(sec.id) < 0;
        });
        if (gallery) gallery.hidden = b.getAttribute('data-cat') !== 'images';
      });
    });
    return;
  }
  /* Build the card row under the key-points/evidence cards */
  var nav = document.createElement('nav');
  nav.className = 'rr-cats';
  nav.id = 'report-categories';
  nav.setAttribute('aria-label', window.__rrEn ? 'Report categories' : 'دسته‌های گزارش');
  nav.innerHTML =
    '<h2 class="rr-cats-title">' + icon('all') + (window.__rrEn ? 'Report sections' : 'بخش‌های گزارش') + '</h2>' +
    '<div class="rr-cats-row" role="group" aria-label="' + (window.__rrEn ? 'Choose a category' : 'انتخاب دسته') + '"></div>' +
    '<p class="rr-cat-status" role="status"></p>';
  var row = nav.querySelector('.rr-cats-row');
  var status = nav.querySelector('.rr-cat-status');
  var buttons = {};
  CATS.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rr-cat';
    b.setAttribute('data-cat', c.id);
    b.setAttribute('aria-pressed', c.id === 'all' ? 'true' : 'false');
    b.innerHTML = icon(c.id) + '<b></b><span></span>';
    b.querySelector('b').textContent = c.title;
    b.querySelector('span').textContent = c.desc;
    b.addEventListener('click', function () { select(c.id, true); });
    row.appendChild(b);
    buttons[c.id] = b;
  });
  cards.insertAdjacentElement('afterend', nav);

  var current = 'all';
  function select(id, scroll) {
    if (!buttons[id]) id = 'all';
    current = id;
    tagged.forEach(function (el) {
      el.hidden = id !== 'all' && el.getAttribute('data-rr-cat') !== id;
    });
    if (gallery) gallery.hidden = id !== 'images';
    CATS.forEach(function (c) {
      buttons[c.id].setAttribute('aria-pressed', c.id === id ? 'true' : 'false');
    });
    var cat = CATS.filter(function (c) { return c.id === id; })[0];
    if (id === 'all') {
      status.innerHTML = window.__rrEn ? 'All sections of the report are shown in order.' : 'همه‌ی بخش‌های گزارش به ترتیب دیده می‌شوند.';
    } else {
      status.innerHTML = window.__rrEn
        ? 'Only the <b></b> section is shown. ' +
          '<button type="button" class="rr-cat-reset">Show all sections</button>'
        : 'فقط بخش <b></b> دیده می‌شود. ' +
          '<button type="button" class="rr-cat-reset">نمایش همه بخش‌ها</button>';
      status.querySelector('b').textContent = cat.title;
      status.querySelector('.rr-cat-reset').addEventListener('click', function () {
        select('all', true);
      });
    }
    if (history.replaceState) {
      history.replaceState(null, '', id === 'all' ? '#report-categories' : '#cat-' + id);
    }
    if (scroll) {
      var first = id === 'all' ? nav
        : main.querySelector('[data-rr-cat="' + id + '"]:not([hidden])');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* Deep links: #cat-story etc. (old #cat-reel maps to story), and section hashes open their category */
  function fromHash() {
    var h = (location.hash || '').slice(1);
    if (h.indexOf('cat-') === 0) { var cid = h.slice(4); select(cid === 'reel' ? 'story' : cid, false); return; }
    if (sectionCat[h] && current !== 'all' && sectionCat[h] !== current) {
      select(sectionCat[h], false);
    }
    /* Direct deep link (e.g. #books): the browser jumps before the
       band/cards/categories are built, then layout shifts and the
       target ends up off-screen on a blank dark area. Re-scroll to
       the real section once built and mark it revealed. */
    if (h && sectionCat[h]) {
      var target = document.getElementById(h);
      if (target) {
        target.hidden = false;
        target.classList.add('rr-in', 'in');
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            target.scrollIntoView({ block: 'start' });
          });
        });
      }
    }
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  /* TOC / in-page anchor clicks switch category when needed */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = (a.getAttribute('href') || '').slice(1);
      if (sectionCat[id] && current !== 'all' && sectionCat[id] !== current) {
        select(sectionCat[id], false);
      }
    });
  });
})();

/* v7b: hero scene closer to the concept image — close group around
   fire inside the cave (episode still v2-s4, labelled reconstruction),
   replacing the wide plain/sunset gathering frame. */
(function () {
  'use strict';
  if (!window.__rr('heroSwap', !window.__rrEn)) return;
  var img = document.querySelector('.hero-cover img');
  if (!img) return;
  var original = img.getAttribute('src');
  img.addEventListener('error', function once() {
    img.removeEventListener('error', once);
    if (original) img.src = original;
  });
  img.src = '../images/hero-cave-fire.svg';
  img.alt = 'سه انسان نخستین دور آتش در دهانه غار — بازسازی تصویری قسمت';
  var cap = document.querySelector('.hero-cover figcaption');
  if (cap) {
    cap.textContent = 'گردهمایی سه انسان نخستین دور آتش در دهانه غار — ' +
      'بازسازی تصویری با هوش مصنوعی؛ عکس واقعی نیست';
  }
})();

/* v13 audit fixes (Hamed: check every detail) */
(function () {
  'use strict';
  /* 1) Skip-link target: #main had no matching id */
  var main = document.querySelector('main');
  if (main && !main.id) main.id = 'main';
  /* 2) Alt text: brand emblem + any image missing alt gets its
        figcaption text (first sentence) so nothing is unlabelled */
  document.querySelectorAll('img.brand-logo').forEach(function (i) {
    if (!i.alt) i.alt = window.__rrEn ? 'A Day in the Past emblem' : 'نشان یه روز در گذشته';
  });
  document.querySelectorAll('figure img:not([alt]), figure img[alt=""]')
    .forEach(function (i) {
      var cap = i.closest('figure').querySelector('figcaption');
      if (cap) i.alt = cap.textContent.replace(/\s+/g, ' ').trim()
        .split('عکس واقعی')[0].split('عکس تاریخی')[0].trim();
    });
  /* 3) Reading-time meta icon was a film strip (reel leftover);
        replace with a clock */
  var metaItems = document.querySelectorAll('.rr-meta-item');
  metaItems.forEach(function (item) {
    if (item.textContent.indexOf('زمان مطالعه') > -1 || item.textContent.indexOf('Reading time') > -1) {
      var svg = item.querySelector('svg');
      if (svg) svg.outerHTML =
        '<svg class="rr-ico" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
        'stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' +
        '<path d="M12 7v5l3 2"/></svg>';
    }
  });
  /* 4) Sources in four honest categories (upgrade directive) with
        understandable link labels instead of raw URLs */
  var sec = document.querySelector('#sources');
  var list = sec && sec.querySelector('ol.sources, ul.sources, ol, ul');
  if (list && !sec.querySelector('.rr-src-group')) {
    var groups = [
      { id: 'research', title: window.__rrEn ? 'Research sources' : 'منابع پژوهشی',
        test: /PNAS|Nature|Science|Scientific Reports|Cell|PLOS|Journal|Antiquity|Documenta Praehistorica|Current Anthropology|e-Forschungsberichte|Arkeoloji|Vegetation History|Paléorient|Routledge|Knopf|Catching Fire|Kindred|World Before Us|DOI|Frontiers in Medicine|Serapis|Ancient Records|Oxford University Press|Cambridge University Press|Bloomsbury|Random House|ISBN|Minarova|Scepter of Egypt/i },
      { id: 'institutes', title: window.__rrEn ? 'Institutions, universities and museums' : 'نهادها، دانشگاه‌ها و موزه‌ها',
        test: /National Museum|National Park Service|Bar-Ilan|Weizmann|Harvard|Natural History Museum|British Museum|Smithsonian Institution|UNESCO|University College|AAAS|Tübingen|University of Reading|University of Oxford|موزه‌ی|دانشگاه/i },
      { id: 'media', title: window.__rrEn ? 'Science and media reports' : 'گزارش‌های علمی و رسانه‌ای',
        test: /National Geographic|Scientific American|New Scientist|Popular Archaeology|popular-archaeology|Smithsonian Magazine|History\.com|Phys\.org|Archaeology Magazine|ThoughtCo/i }
    ];
    var items = Array.prototype.slice.call(list.querySelectorAll(':scope > li'));
    var buckets = { research: [], institutes: [], media: [], other: [] };
    items.forEach(function (li) {
      var t = li.textContent;
      var placed = false;
      groups.forEach(function (g) {
        if (!placed && g.test.test(t)) { buckets[g.id].push(li); placed = true; }
      });
      if (!placed) buckets.other.push(li);
      li.querySelectorAll('a').forEach(function (a) {
        var host = '';
        try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) {}
        var label = a.textContent.trim();
        if (!label || /^https?:\/\//i.test(label)) {
          a.textContent = (window.__rrEn ? 'View source' : 'مشاهده منبع') + (host ? ' — ' + host : '');
        }
        a.setAttribute('aria-label', (window.__rrEn ? 'View source at ' : 'مشاهده منبع در ') + host);
      });
    });
    if (buckets.other.length) {
      groups.push({ id: 'other', title: window.__rrEn ? 'Other sources' : 'منابع دیگر' });
    }
    var frag = document.createDocumentFragment();
    groups.forEach(function (g) {
      if (!buckets[g.id].length) return;
      var h = document.createElement('h3');
      h.className = 'rr-src-group';
      h.textContent = g.title;
      frag.appendChild(h);
      var ol = document.createElement('ol');
      ol.className = 'sources rr-src-list';
      buckets[g.id].forEach(function (li) { ol.appendChild(li); });
      frag.appendChild(ol);
    });
    /* Fourth category: image credits live with the gallery/archive */
    var h4 = document.createElement('h3');
    h4.className = 'rr-src-group';
    h4.textContent = window.__rrEn ? 'Images and credits' : 'تصاویر و اعتبارها';
    frag.appendChild(h4);
    var p = document.createElement('p');
    p.className = 'rr-src-images';
    p.innerHTML = window.__rrEn
      ? 'The credit for each real photograph appears beneath it in the ' +
        '<a href="#cat-images">Images</a> section, with the full list of credits in the ' +
        '<a href="#archive">documentary archive</a>.'
      : 'اعتبار هر عکس واقعی زیر همان عکس در بخش ' +
        '<a href="#cat-images">تصاویر</a> و فهرست کامل اعتبارها در ' +
        '<a href="#archive">آرشیو مستندات</a> آمده است.';
    frag.appendChild(p);
    list.replaceWith(frag);
  }
})();

/* v13 audit: every remaining image gets an alt (era thumbnails in
   the museum shell are decorative beside their labels) */
(function () {
  document.querySelectorAll('img:not([alt])').forEach(function (i) {
    i.alt = '';
    i.setAttribute('aria-hidden', 'true');
  });
})();
