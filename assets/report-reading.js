/* یه روز در گذشته — Shared report reading system v2
   Continuous scroll, collapsible TOC, resume position, theme toggle.
   No content is created or removed; this only enhances the page. */
(function () {
  'use strict';
  var fa = function (n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  };

  /* ---- Theme toggle (same storage key as the homepage) ---- */
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light' : 'dark';
  }

  /* ---- Collapsible TOC (mobile) ---- */
  var toc = document.querySelector('nav.toc, .toc');
  if (toc) {
    if (!toc.id) toc.id = 'report-toc';
    var tocBtn = document.createElement('button');
    tocBtn.type = 'button';
    tocBtn.className = 'toc-toggle';
    tocBtn.setAttribute('aria-expanded', 'false');
    tocBtn.textContent = 'نمایش فهرست مطالب';
    toc.classList.add('toc-collapsed');
    var tocList = toc.querySelector('ol, ul');
    if (tocList) toc.insertBefore(tocBtn, tocList);
    tocBtn.addEventListener('click', function () {
      var collapsed = toc.classList.toggle('toc-collapsed');
      tocBtn.setAttribute('aria-expanded', String(!collapsed));
      tocBtn.textContent = collapsed ? 'نمایش فهرست مطالب' : 'بستن فهرست مطالب';
    });
    toc.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toc.classList.add('toc-collapsed');
        tocBtn.setAttribute('aria-expanded', 'false');
        tocBtn.textContent = 'نمایش فهرست مطالب';
      }
    });
  }

  /* ---- Fixed reading bar: back to TOC / back to top ---- */
  var bar = document.createElement('div');
  bar.className = 'reading-bar bar-hidden';
  bar.innerHTML =
    '<button type="button" data-reading-toc>فهرست</button>' +
    '<button type="button" data-reading-top aria-label="بازگشت به بالا">↑ بالا</button>' +
    '<button type="button" class="bar-font" data-font-dec aria-label="کوچک‌تر کردن متن">A−</button>' +
    '<button type="button" class="bar-font" data-font-inc aria-label="بزرگ‌تر کردن متن">A＋</button>' +
    '<span class="bar-progress" data-reading-progress aria-hidden="true">۰٪</span>' +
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
    themeBtn.textContent = light ? '☾ تاریک' : '☀ روشن';
    themeBtn.setAttribute('aria-label',
      light ? 'تغییر به حالت تاریک' : 'تغییر به حالت روشن');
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
      '<span>ادامه‌ی مطالعه از جایی که رها کرده بودی؟</span>' +
      '<button type="button" data-resume>ادامه بده</button>' +
      '<button type="button" class="resume-dismiss" data-resume-dismiss>از اول</button>';
    document.body.appendChild(banner);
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
    chip.innerHTML = 'زمان مطالعه: <b>حدود ' + fa(mins) + ' دقیقه</b>';
    meta.appendChild(chip);
  }

  /* ---- Chapter prev/next navigation between sections ---- */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll('main section[id]'));
  sections.forEach(function (sec, i) {
    if (i === sections.length - 1) return;
    var nav = document.createElement('nav');
    nav.className = 'chapter-nav';
    nav.setAttribute('aria-label', 'ناوبری میان فصل‌ها');
    var prev = sections[i - 1], next = sections[i + 1];
    function titleOf(el) {
      var h = el.querySelector('h2');
      return h ? h.textContent.trim() : '';
    }
    nav.innerHTML =
      (prev ? '<a class="prev" href="#' + prev.id + '">‹ فصل قبل: ' +
        titleOf(prev) + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="#' + next.id + '">فصل بعد: ' +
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
    if (progressLabel) progressLabel.textContent = fa(pct) + '٪';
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
  if (ghost && toc) { ghost.setAttribute('href', '#report-toc'); ghost.textContent = 'فهرست مطالب'; }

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
  lightbox.setAttribute('aria-label', 'نمایش بزرگ تصویر');
  lightbox.innerHTML = '<button type="button" class="rr-close" aria-label="بستن">✕</button>' +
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
    img.setAttribute('aria-label', 'بزرگ‌نمایی تصویر: ' + (img.alt || ''));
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
    shareBtn.textContent = 'اشتراک‌گذاری گزارش';
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () {
          shareBtn.textContent = 'پیوند گزارش کپی شد ✓';
          setTimeout(function () { shareBtn.textContent = 'اشتراک‌گذاری گزارش'; }, 2600);
        }).catch(function () {});
      }
    });
    endnav.appendChild(shareBtn);
  }

  /* Gentle reveal on scroll, respecting reduced motion */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && 'IntersectionObserver' in window) {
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
    period.innerHTML = icon('period') + 'دوره: <b>پارینه‌سنگی</b>';
    meta.insertBefore(period, meta.firstChild);
    var names = ['calendar', 'film', 'sound', 'clock'];
    meta.querySelectorAll(':scope > span').forEach(function (span, i) {
      if (i === 0) return;
      span.insertAdjacentHTML('afterbegin', icon(names[i - 1] || 'clock'));
    });
    if (cta) {
      var primary = cta.querySelector('.btn:not(.ghost)');
      if (primary) {
        primary.innerHTML = icon('book') + 'شروع مطالعه';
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
    chip.innerHTML = icon('zoom') + 'نمایش تصویر بزرگ';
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

  /* Cinematic entrance for cards/sections, staggered lightly, once */
  if (!reduced && 'IntersectionObserver' in window) {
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
