/* یه روز در گذشته — real audio reading (browser speechSynthesis) + accessibility layer.
   No audio file is faked: the visitor's own browser voice reads the page text.
   If the device has no Persian voice, the UI says so plainly instead of pretending. */
(function () {
  'use strict';
  if (window.__yekroozAA) return; window.__yekroozAA = true;

  var lang = (document.documentElement.lang || 'fa').slice(0, 2).toLowerCase();
  var fa = lang !== 'en';
  var T = fa ? {
    skip: 'پرش به محتوای اصلی', bar: 'ابزار دسترس‌پذیری دیداری',
    play: '▶ خواندن گزارش', pause: '⏸ مکث', resume: '▶ ادامه', stop: '⏹ توقف',
    prev: 'بخش قبلی', next: 'بخش بعدی', rate: 'سرعت', voice: 'صدا',
    font: 'اندازه متن', fontSmaller: 'متن کوچک‌تر', fontReset: 'متن پیش‌فرض', fontBigger: 'متن بزرگ‌تر',
    contrast: 'کنتراست بالا', spacing: 'فاصله خطوط بیشتر', motion: 'کاهش حرکت',
    ready: 'آماده خواندن است. صدا از مرورگر خودتان پخش می‌شود، فایل صوتی جداگانه‌ای نیست.',
    noTTS: 'این مرورگر خواندن صوتی (speechSynthesis) ندارد؛ دکمه صوتی غیرفعال است.',
    noFaVoice: '⚠ روی این دستگاه صدای فارسی پیدا نشد؛ مرورگر با صدای پیش‌فرض می‌خواند و تلفظ ممکن است درست نباشد. برای صدای فارسی، صدای فارسی را در تنظیمات دستگاه/مرورگر نصب کنید.',
    reading: 'در حال خواندن', paused: 'مکث کرد', stopped: 'خواندن متوقف شد', done: 'خواندن گزارش تمام شد',
    part: function (i, n) { return 'بخش ' + i + ' از ' + n; },
    newTab: '(در پنجره جدید باز می‌شود)',
    help: 'راهنمای صفحه‌کلید', helpText: 'Tab حرکت بین دکمه‌ها؛ همه دکمه‌ها با Enter یا Space هم کار می‌کنند.'
  } : {
    skip: 'Skip to main content', bar: 'Audio reading and accessibility tools',
    play: '▶ Read this report', pause: '⏸ Pause', resume: '▶ Resume', stop: '⏹ Stop',
    prev: 'Previous section', next: 'Next section', rate: 'Speed', voice: 'Voice',
    font: 'Text size', fontSmaller: 'Smaller text', fontReset: 'Default text size', fontBigger: 'Larger text',
    contrast: 'High contrast', spacing: 'More line spacing', motion: 'Reduce motion',
    ready: 'Ready. Your own browser voice reads the page; there is no separate audio file.',
    noTTS: 'This browser has no speech synthesis; the audio button is disabled.',
    noFaVoice: '⚠ No English voice was found on this device; the browser default voice will be used.',
    reading: 'Reading', paused: 'Paused', stopped: 'Reading stopped', done: 'Finished reading the report',
    part: function (i, n) { return 'Section ' + i + ' of ' + n; },
    newTab: '(opens in a new window)',
    help: 'Keyboard help', helpText: 'Tab moves between buttons; Alt+P play/pause; Alt+S stop. Enter or Space activates any button.'
  };

  /* ---------- preferences ---------- */
  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('yekrooz-aa') || '{}'); } catch (e) {}
  function savePrefs() { try { localStorage.setItem('yekrooz-aa', JSON.stringify(prefs)); } catch (e) {} }
  function applyPrefs() {
    var h = document.documentElement;
    if (prefs.font) h.setAttribute('data-aa-font', prefs.font); else h.removeAttribute('data-aa-font');
    if (prefs.contrast) h.setAttribute('data-aa-contrast', 'high'); else h.removeAttribute('data-aa-contrast');
    if (prefs.spacing) h.setAttribute('data-aa-spacing', 'loose'); else h.removeAttribute('data-aa-spacing');
    if (prefs.motion) h.setAttribute('data-aa-motion', 'reduce'); else h.removeAttribute('data-aa-motion');
  }
  applyPrefs();

  /* ---------- structural a11y fixes (no invented content) ---------- */
  function fixStructure() {
    var main = document.querySelector('main') || document.body;
    if (main.tagName === 'MAIN') {
      if (!main.id) main.id = 'main-content';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      if (!main.getAttribute('aria-label') && !main.getAttribute('aria-labelledby'))
        main.setAttribute('aria-label', fa ? 'محتوای اصلی' : 'Main content');
    }
    // skip link: keep a healthy existing one, repair a broken target, else inject
    var skips = document.querySelectorAll('.skip-link,.aa-skip');
    skips.forEach(function (s, i) { if (i > 0) s.remove(); });  // never two skip links
    var skip = skips[0] || document.querySelector('a[href^="#main"],a[href="#content"]');
    if (skip) {
      var target = document.querySelector(skip.getAttribute('href') || '');
      if (!target && main.id) skip.setAttribute('href', '#' + main.id);
      skip.classList.add('aa-skip');
    } else if (main.id) {
      skip = document.createElement('a');
      skip.className = 'aa-skip'; skip.href = '#' + main.id; skip.textContent = T.skip;
      document.body.insertBefore(skip, document.body.firstChild);
    }
    // images: never invent alt. Derive only from a real figcaption / title / aria-label.
    var missing = [];
    document.querySelectorAll('img').forEach(function (img) {
      if (img.hasAttribute('alt')) return;
      var fig = img.closest('figure');
      var cap = fig && fig.querySelector('figcaption');
      var derived = (cap && cap.textContent.trim()) || img.getAttribute('aria-label') || img.title || '';
      img.setAttribute('alt', derived);
      if (!derived) { img.setAttribute('data-aa-alt-missing', '1'); missing.push(img.currentSrc || img.src); }
    });
    if (missing.length && window.console) console.warn('[a11y] images without alt (needs editorial alt):', missing);
    // lightbox images ship with alt="" — copy the clicked image's real alt when opened
    var lastAlt = '';
    document.addEventListener('click', function (e) {
      var img = e.target.closest && e.target.closest('img');
      if (img && img.alt) lastAlt = img.alt;
      setTimeout(function () {
        document.querySelectorAll('.lightbox-img,[role="dialog"] img').forEach(function (li) {
          if (!li.alt && lastAlt) li.alt = lastAlt;
        });
      }, 60);
    }, true);
    // icon-only controls with a recognisable job get a name; anything else is left flagged, not guessed
    var names = [
      [/theme|dark|light/i, fa ? 'تغییر تم روشن/تیره' : 'Toggle light/dark theme'],
      [/search/i, fa ? 'جست‌وجو' : 'Search'], [/menu|nav-toggle|burger/i, fa ? 'منو' : 'Menu'],
      [/close/i, fa ? 'بستن' : 'Close'], [/share/i, fa ? 'اشتراک‌گذاری' : 'Share'],
      [/back-top|to-top|scroll-top/i, fa ? 'بازگشت به بالا' : 'Back to top'],
      [/prev/i, T.prev], [/next/i, T.next]
    ];
    document.querySelectorAll('button,a[href]').forEach(function (el) {
      var name = (el.getAttribute('aria-label') || el.textContent || '').trim();
      if (name) return;
      var hint = (el.id + ' ' + el.className);
      for (var i = 0; i < names.length; i++)
        if (names[i][0].test(hint)) { el.setAttribute('aria-label', names[i][1]); return; }
      el.setAttribute('data-aa-name-missing', '1');
    });
    // new-tab links announce themselves; rel hardened
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      a.rel = (a.rel + ' noopener').trim();
      var label = a.getAttribute('aria-label') || a.textContent.trim();
      if (label && label.indexOf(T.newTab) === -1) a.setAttribute('aria-label', label + ' ' + T.newTab);
    });
    // tables: scope + a name from the nearest preceding heading when no caption exists
    document.querySelectorAll('table').forEach(function (tb) {
      tb.querySelectorAll('tr:first-child th').forEach(function (th) { th.setAttribute('scope', 'col'); });
      tb.querySelectorAll('tr th:first-child').forEach(function (th) {
        if (!th.hasAttribute('scope')) th.setAttribute('scope', 'row');
      });
      if (!tb.querySelector('caption') && !tb.getAttribute('aria-label')) {
        var h = tb.closest('section,article,main');
        var head = h && h.querySelector('h2,h3');
        if (head) tb.setAttribute('aria-label', head.textContent.trim());
      }
    });
    // multiple navs need distinct names
    var navs = document.querySelectorAll('nav:not([aria-label]):not([aria-labelledby])');
    navs.forEach(function (nav, i) {
      nav.setAttribute('aria-label', (fa ? 'ناوبری ' : 'Navigation ') + (navs.length > 1 ? (i + 1) : ''));
    });
    return main;
  }

  /* ---------- readable blocks ---------- */
  function collectBlocks(main) {
    var sel = 'h1,h2,h3,p,li,blockquote,figcaption';
    var blocks = [];
    main.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('nav,footer,header,.aa-bar,[aria-hidden="true"]')) return;
      if (el.querySelector('p,li')) return;               // container, children counted instead
      var style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      var text = el.textContent.replace(/\s+/g, ' ').trim();
      if (text.length < 2) return;
      blocks.push({ el: el, text: text });
    });
    return blocks;
  }
  function chunk(text) {  // short utterances: long ones stall/cut off in Chrome
    var parts = text.match(/[^.!؟?؛;\n]+[.!؟?؛;]?/g) || [text], out = [], cur = '';
    parts.forEach(function (p) {
      if ((cur + p).length > 180 && cur) { out.push(cur.trim()); cur = p; } else cur += p;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  /* ---------- toolbar ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls; if (text) n.textContent = text; return n;
  }
  function buildBar(main) {
    var bar = el('section', 'aa-bar');
    bar.setAttribute('aria-label', T.bar);
    var g1 = el('div', 'aa-group'); g1.setAttribute('role', 'group');
    g1.setAttribute('aria-label', fa ? 'خواندن صوتی' : 'Audio reading');
    var play = el('button', '', T.play); play.type = 'button';
    var stop = el('button', '', T.stop); stop.type = 'button'; stop.disabled = true;
    var prev = el('button', '', '⏮'); prev.type = 'button'; prev.setAttribute('aria-label', T.prev);
    var next = el('button', '', '⏭'); next.type = 'button'; next.setAttribute('aria-label', T.next);
    var prog = el('span', 'aa-progress'); prog.setAttribute('aria-hidden', 'true');
    var rateLab = el('label', '', T.rate); rateLab.htmlFor = 'aa-rate';
    var rate = el('select'); rate.id = 'aa-rate';
    [['0.75', '۰٫۷۵×'], ['1', '۱×'], ['1.25', '۱٫۲۵×'], ['1.5', '۱٫۵×']].forEach(function (o) {
      var opt = el('option', '', fa ? o[1] : o[0] + '×'); opt.value = o[0]; rate.appendChild(opt);
    });
    rate.value = String(prefs.rate || 1);
    var voiceLab = el('label', '', T.voice); voiceLab.htmlFor = 'aa-voice';
    var voice = el('select'); voice.id = 'aa-voice';
    [play, stop, prev, next, prog, rateLab, rate, voiceLab, voice].forEach(function (n) { g1.appendChild(n); });

    var g2 = el('div', 'aa-group'); g2.setAttribute('role', 'group');
    g2.setAttribute('aria-label', fa ? 'دسترس‌پذیری دیداری' : 'Visual accessibility');
    var fontLab = el('span', '', T.font); fontLab.id = 'aa-font-lab';
    var smaller = el('button', '', 'A−'); smaller.type = 'button'; smaller.setAttribute('aria-label', T.fontSmaller);
    var reset = el('button', '', 'A'); reset.type = 'button'; reset.setAttribute('aria-label', T.fontReset);
    var bigger = el('button', '', 'A+'); bigger.type = 'button'; bigger.setAttribute('aria-label', T.fontBigger);
    function toggle(label, key) {
      var b = el('button', '', label); b.type = 'button';
      b.setAttribute('aria-pressed', prefs[key] ? 'true' : 'false');
      b.addEventListener('click', function () {
        prefs[key] = !prefs[key]; b.setAttribute('aria-pressed', prefs[key] ? 'true' : 'false');
        applyPrefs(); savePrefs();
      });
      return b;
    }
    [fontLab, smaller, reset, bigger, toggle(T.contrast, 'contrast'),
     toggle(T.spacing, 'spacing'), toggle(T.motion, 'motion')].forEach(function (n) { g2.appendChild(n); });

    var status = el('p', 'aa-status'); status.setAttribute('aria-live', 'polite'); status.setAttribute('role', 'status');
    var help = el('details', 'aa-help');
    help.appendChild(el('summary', '', T.help));
    help.appendChild(el('p', '', T.helpText));
    /* Persian pages: no audio reading controls at all (Hamed, 2026-12-14); visual accessibility only. */
    (fa ? [g2, help] : [g1, g2, status, help]).forEach(function (n) { bar.appendChild(n); });
    main.insertBefore(bar, main.firstChild);
    return { bar: bar, play: play, stop: stop, prev: prev, next: next, prog: prog,
             rate: rate, voice: voice, status: status, smaller: smaller, reset: reset, bigger: bigger };
  }

  function init() {
    var main = fixStructure();
    var ui = buildBar(main);
    var sizes = ['', '112', '125', '150'];
    function setFont(step) {
      var i = Math.max(0, Math.min(sizes.length - 1, sizes.indexOf(prefs.font || '') + step));
      prefs.font = sizes[i] || ''; applyPrefs(); savePrefs();
    }
    ui.smaller.addEventListener('click', function () { setFont(-1); });
    ui.bigger.addEventListener('click', function () { setFont(1); });
    ui.reset.addEventListener('click', function () { prefs.font = ''; applyPrefs(); savePrefs(); });
    if (fa) return;  // no Persian audio reading; visual tools above stay

    if (!('speechSynthesis' in window)) {
      ui.play.disabled = ui.prev.disabled = ui.next.disabled = true;
      ui.status.textContent = T.noTTS; return;
    }
    var synth = window.speechSynthesis;
    var blocks = [], idx = 0, queue = [], state = 'idle', keepAlive = null;

    function voicesForLang() {
      return synth.getVoices().filter(function (v) {
        return v.lang && v.lang.toLowerCase().indexOf(lang) === 0;
      });
    }
    function refreshVoices() {
      var vs = voicesForLang();
      ui.voice.innerHTML = '';
      if (!vs.length) {
        var o = el('option', '', fa ? 'صدای فارسی یافت نشد' : 'No matching voice'); o.value = '';
        ui.voice.appendChild(o); ui.voice.disabled = true;
        if (state === 'idle') ui.status.textContent = T.noFaVoice;
        return;
      }
      ui.voice.disabled = false;
      vs.forEach(function (v, i) {
        var o = el('option', '', v.name + ' (' + v.lang + ')'); o.value = String(i);
        ui.voice.appendChild(o);
      });
      if (state === 'idle') ui.status.textContent = T.ready;
    }
    refreshVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', refreshVoices);
    else synth.onvoiceschanged = refreshVoices;

    function highlight() {
      document.querySelectorAll('.aa-reading').forEach(function (n) { n.classList.remove('aa-reading'); });
      if (blocks[idx]) {
        blocks[idx].el.classList.add('aa-reading');
        var r = blocks[idx].el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight)
          blocks[idx].el.scrollIntoView({ block: 'center', behavior: prefs.motion ? 'auto' : 'smooth' });
      }
      ui.prog.textContent = blocks.length ? T.part(Math.min(idx + 1, blocks.length), blocks.length) : '';
    }
    function speakBlock() {
      if (idx >= blocks.length) return finish();
      highlight();
      queue = chunk(blocks[idx].text);
      speakNext();
    }
    function speakNext() {
      if (state !== 'playing') return;
      if (!queue.length) { idx++; return speakBlock(); }
      var u = new SpeechSynthesisUtterance(queue.shift());
      u.lang = fa ? 'fa-IR' : 'en-US';
      u.rate = parseFloat(ui.rate.value) || 1;
      var vs = voicesForLang(), chosen = vs[parseInt(ui.voice.value, 10) || 0];
      if (chosen) u.voice = chosen;
      u.onend = function () { if (state === 'playing') speakNext(); };
      u.onerror = function (e) {
        if (e.error === 'canceled' || e.error === 'interrupted') return;
        if (state === 'playing') speakNext();
      };
      synth.speak(u);
    }
    function setState(s, msg) {
      state = s;
      ui.play.textContent = s === 'playing' ? T.pause : (s === 'paused' ? T.resume : T.play);
      ui.stop.disabled = s === 'idle';
      if (msg) ui.status.textContent = msg;
      clearInterval(keepAlive);
      if (s === 'playing')  // Chrome stalls long sessions without periodic resume()
        keepAlive = setInterval(function () { if (state === 'playing' && synth.paused) synth.resume(); }, 10000);
    }
    function finish() {
      setState('idle', T.done); idx = 0; highlightClear();
    }
    function highlightClear() {
      document.querySelectorAll('.aa-reading').forEach(function (n) { n.classList.remove('aa-reading'); });
      ui.prog.textContent = '';
    }
    function start(from) {
      blocks = collectBlocks(main);
      if (!blocks.length) { ui.status.textContent = fa ? 'متنی برای خواندن پیدا نشد.' : 'No readable text found.'; return; }
      synth.cancel(); idx = Math.max(0, Math.min(from || 0, blocks.length - 1));
      setState('playing', T.reading + ' — ' + T.part(idx + 1, blocks.length));
      speakBlock();
    }
    ui.play.addEventListener('click', function () {
      if (state === 'playing') { synth.pause(); setState('paused', T.paused); }
      else if (state === 'paused') { synth.resume(); setState('playing', T.reading); }
      else start(idx);
    });
    ui.stop.addEventListener('click', function () {
      synth.cancel(); idx = 0; setState('idle', T.stopped); highlightClear();
    });
    ui.prev.addEventListener('click', function () { start(Math.max(0, idx - 1)); });
    ui.next.addEventListener('click', function () { start(idx + 1); });
    ui.rate.addEventListener('change', function () {
      prefs.rate = parseFloat(ui.rate.value); savePrefs();
      if (state !== 'idle') start(idx);   // apply new speed from current block
    });
    document.addEventListener('keydown', function (e) {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key.toLowerCase();
      if (k === 'p') { e.preventDefault(); ui.play.click(); }
      if (k === 's') { e.preventDefault(); ui.stop.click(); }
    });
    window.addEventListener('pagehide', function () { synth.cancel(); });
    // test hook (used by tests/, harmless in production)
    window.__aaTest = { collect: function () { return collectBlocks(main).length; },
                        chunk: chunk, state: function () { return state; } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
