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
  bar.className = 'reading-bar';
  bar.innerHTML =
    '<button type="button" data-reading-toc>فهرست</button>' +
    '<button type="button" data-reading-top aria-label="بازگشت به بالا">↑ بالا</button>' +
    '<button type="button" class="bar-font" data-font-dec aria-label="کوچک‌تر کردن متن">A−</button>' +
    '<button type="button" class="bar-font" data-font-inc aria-label="بزرگ‌تر کردن متن">A＋</button>' +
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

  /* Keep the Persian-digit helper available for future shared widgets. */
  window.__yekroozFa = fa;
})();
