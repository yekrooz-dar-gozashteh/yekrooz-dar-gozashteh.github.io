/* یه روز در گذشته — Shared report reading system v1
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
    '<button type="button" data-reading-toc>فهرست مطالب</button>' +
    '<button type="button" data-reading-top>بازگشت به بالا</button>' +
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
  document.querySelectorAll('img:not([loading])').forEach(function (img, i) {
    if (i > 1) { img.loading = 'lazy'; img.decoding = 'async'; }
  });

  /* Keep the Persian-digit helper available for future shared widgets. */
  window.__yekroozFa = fa;
})();
