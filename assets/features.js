/* یه روز در گذشته — features.js
   Search (full-text, Persian-normalized) · Share · Related · Follow (RSS+Instagram) · Comments (EchoThread, Persian UI layer)
   Mount points (all optional, dir=rtl pages):
     <div data-yk-search></div>            search button + modal (index lazy-loaded on first open)
     <div data-yk-share></div>             share row for current page
     <div data-yk-related></div>           related reports for current slug
     <div data-yk-follow></div>            RSS + Instagram follow (no email form — see REPORT.md)
     <div data-yk-comments></div>          EchoThread guest comments (Persian UI, manual moderation)
   Optional config before this script:
     window.YEKROOZ_FEATURES = { base:"../" };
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
  var IS_EN = document.documentElement.lang === "en" || /\/en\//.test(location.pathname);
  function L(en, faText) { return IS_EN ? en : faText; }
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
    if (!indexPromise) indexPromise = Promise.all([
      fetch(url("assets/search-index.json")).then(function (r) { if (!r.ok) throw new Error("index " + r.status); return r.json(); }),
      fetch(url("assets/search-elam.json")).then(function (r) { return r.ok ? r.json() : {docs:[]}; }).catch(function () { return {docs:[]}; }),
      fetch(url("assets/search-iran.json")).then(function (r) { return r.ok ? r.json() : {docs:[]}; }).catch(function () { return {docs:[]}; })
    ]).then(function (parts) {
      var data = parts[0];
      [parts[1], parts[2]].forEach(function (extra) {
        ((extra && extra.docs) || []).forEach(function (d) { if (!data.docs.some(function (x) { return x.slug === d.slug; })) data.docs.push(d); });
      });
      data.count = data.docs.length;
      data.docs.forEach(function (d) {
        d._title = normalize(d.heading + " " + d.title);
        d._head = normalize((d.headings || []).join(" "));
        var nm = normalizeWithMap(d.text); d._norm = nm.text; d._map = nm.map;
      });
      return data;
    });
    return indexPromise;
  }
  function isWordChar(c) { return !!c && /[\p{L}\p{N}]/u.test(c); }
  function wordIndex(hay, needle, from) { var i = from || 0; while ((i = hay.indexOf(needle, i)) >= 0) { if (!isWordChar(hay[i - 1])) return i; i += 1; } return -1; }
  function count(hay, needle) { var n = 0, i = 0; while ((i = wordIndex(hay, needle, i)) >= 0) { n++; i += needle.length; } return n; }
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
        var p = wordIndex(d._norm, term, 0); if (p >= 0 && (firstPos < 0 || p < firstPos)) firstPos = p;
      }
      if (terms.length > 1 && d._norm.indexOf(q) >= 0) score += 40; // exact phrase
      out.push({ doc: d, score: score, pos: firstPos, terms: terms });
    });
    /* «سند» alone is also the common word for "document" in nearly every
       report; a bare query means the Indus, so keep only reports that use
       it in a geographic phrase (دره‌ی سند / تمدن سند / هاراپا). */
    if (q === "سند") {
      var geo = out.filter(function (r) {
        return /دره سند|دره ی سند|تمدن سند|رود سند|هاراپا/.test(r.doc._norm);
      });
      geo.forEach(function (r) {
        r.score += count(r.doc._norm, "دره سند") * 50 + count(r.doc._norm, "دره ی سند") * 50 +
                   count(r.doc._norm, "تمدن سند") * 50 + count(r.doc._norm, "هاراپا") * 20;
      });
      if (geo.length) out = geo;
    }
    return out.sort(function (a, b) { return b.score - a.score; }).slice(0, 12);
  }
  function snippet(r) {
    var d = r.doc; if (r.pos < 0) return esc(d.desc || d.text.slice(0, 180));
    var startN = Math.max(0, r.pos - 90), endN = Math.min(d._norm.length, r.pos + 170);
    var start = d._map[startN] || 0, end = (d._map[endN - 1] || d.text.length - 1) + 1;
    var html = (start > 0 ? "… " : ""), cursor = start;
    var hits = [];
    r.terms.forEach(function (term) {
      var i = startN;
      while ((i = wordIndex(d._norm, term, i)) >= 0 && i < endN) { hits.push([d._map[i], (d._map[i + term.length - 1] || d._map[i]) + 1]); i += term.length; }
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
    var overlay = el("div", "yk yk-overlay"); overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", L("Search the reports", "جست‌وجو در گزارش‌ها"));
    var dialog = el("div", "yk-dialog");
    var head = el("div", "yk-dialog-head");
    var input = el("input", "yk-input"); input.type = "search"; input.placeholder = L("Search the full text of the reports…", "جست‌وجو در متن گزارش‌ها…"); input.setAttribute("aria-label", L("Search phrase", "عبارت جست‌وجو"));
    var close = el("button", "yk-close", "×"); close.type = "button"; close.setAttribute("aria-label", L("Close search", "بستن جست‌وجو"));
    var status = el("div", "yk-status", L("Loading the search index…", "در حال بارگذاری نمایه‌ی جست‌وجو…"));
    var results = el("div", "yk-results");
    head.appendChild(input); head.appendChild(close);
    dialog.appendChild(head); dialog.appendChild(status); dialog.appendChild(results); overlay.appendChild(dialog);
    document.body.appendChild(overlay); input.focus();
    var data = null, timer = null;
    loadIndex().then(function (d) { data = d; status.textContent = IS_EN ? "The full text of " + d.count + " reports is ready; type a word or phrase." : "متن کامل " + d.count + " گزارش آماده است؛ واژه یا عبارت بنویسید."; run(); })
      .catch(function () { status.textContent = L("The search index could not be loaded; check your connection and try again.", "نمایه‌ی جست‌وجو بارگذاری نشد؛ اتصال اینترنت را بررسی و دوباره تلاش کنید."); });
    function run() {
      if (!data) return;
      var q = input.value.trim(); results.innerHTML = "";
      if (!q) { status.textContent = IS_EN ? "The full text of " + data.count + " reports is ready; type a word or phrase." : "متن کامل " + data.count + " گزارش آماده است؛ واژه یا عبارت بنویسید."; return; }
      var found = search(data.docs, q);
      status.textContent = IS_EN ? (found.length ? found.length + " reports found." : "No report found for this phrase; try another form of the word.") : (found.length ? found.length + " گزارش پیدا شد." : "گزارشی با این عبارت پیدا نشد؛ شکل دیگری از واژه را امتحان کنید.");
      found.forEach(function (r) {
        var a = el("a", "yk-result"); a.href = url(r.doc.url);
        a.appendChild(el("h3", null, r.doc.heading));
        a.appendChild(el("span", "yk-season", IS_EN ? r.doc.season + " Season" : "فصل " + r.doc.season));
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
    var b = el("button", "yk-btn", L("Search the reports", "جست‌وجو در گزارش‌ها")); b.type = "button";
    b.addEventListener("click", openSearch); mount.appendChild(b);
  });

  /* ---------- Share ---------- */
  document.querySelectorAll("[data-yk-share]").forEach(function (mount) {
    mount.classList.add("yk");
    mount.appendChild(el("h2", "yk-title", L("Share this report", "اشتراک‌گذاری این گزارش")));
    var row = el("div", "yk-row");
    var pageUrl = location.href.split("#")[0], title = document.title;
    var u = encodeURIComponent(pageUrl), t = encodeURIComponent(title);
    function link(label, href) { var a = el("a", "yk-btn", label); a.href = href; a.target = "_blank"; a.rel = "noopener"; row.appendChild(a); }
    if (navigator.share) {
      var native = el("button", "yk-btn", L("Share…", "اشتراک‌گذاری…")); native.type = "button";
      native.addEventListener("click", function () { navigator.share({ title: title, url: pageUrl }).catch(function () {}); });
      row.appendChild(native);
    }
    link(L("Telegram", "تلگرام"), "https://t.me/share/url?url=" + u + "&text=" + t);
    link(L("WhatsApp", "واتس‌اپ"), "https://wa.me/?text=" + t + "%20" + u);
    link(L("X", "ایکس"), "https://twitter.com/intent/tweet?url=" + u + "&text=" + t);
    link(L("Facebook", "فیسبوک"), "https://www.facebook.com/sharer/sharer.php?u=" + u);
    link(L("LinkedIn", "لینکدین"), "https://www.linkedin.com/sharing/share-offsite/?url=" + u);
    var mail = el("a", "yk-btn", L("Email", "ایمیل")); mail.href = "mailto:?subject=" + t + "&body=" + u; row.appendChild(mail);
    var copy = el("button", "yk-btn", L("Copy link", "کپی پیوند")); copy.type = "button";
    copy.addEventListener("click", function () {
      function done() { copy.textContent = L("Link copied ✓", "پیوند کپی شد ✓"); setTimeout(function () { copy.textContent = L("Copy link", "کپی پیوند"); }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pageUrl).then(done).catch(function () { fallback(); });
      else fallback();
      function fallback() { var ta = el("textarea"); ta.value = pageUrl; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { copy.textContent = pageUrl; } ta.remove(); }
    });
    row.appendChild(copy); mount.appendChild(row);
  });

  /* ---------- Related ---------- */
  document.querySelectorAll("[data-yk-related]").forEach(function (mount) {
    var slug = (location.pathname.replace(/\/+$/, "").split("/").pop() || "");
    var isEn = document.documentElement.lang === "en" || /\/en\//.test(location.pathname);
    fetch(url("assets/related.json")).then(function (r) { return r.json(); }).then(function (related) {
      var items = (isEn && related["en/" + slug]) || related[slug];
      if (!items || !items.length) return;
      mount.classList.add("yk");
      mount.appendChild(el("h2", "yk-title", isEn ? "Related reports" : "گزارش‌های مرتبط"));
      var grid = el("div", "yk-grid");
      items.forEach(function (it) {
        var a = el("a", "yk-card"); a.href = url(it.url);
        a.appendChild(el("span", "yk-season", (isEn ? it.season + " Season" : "فصل " + it.season)));
        a.appendChild(el("h3", null, it.title));
        grid.appendChild(a);
      });
      mount.appendChild(grid);
    }).catch(function () { /* render nothing rather than a broken box */ });
  });

  /* ---------- Follow: real RSS + real Instagram; NO email form ---------- */
  document.querySelectorAll("[data-yk-follow]").forEach(function (mount) {
    mount.classList.add("yk");
    mount.appendChild(el("h2", "yk-title", L("Do not miss the next episode", "از قسمت تازه جا نمانید")));
    var row = el("div", "yk-row");
    var ig = el("a", "yk-btn", L("Follow on Instagram", "دنبال‌کردن در اینستاگرام")); ig.href = INSTAGRAM; ig.target = "_blank"; ig.rel = "noopener"; row.appendChild(ig);
    var rss = el("a", "yk-btn", L("Reports RSS feed", "خوراک RSS گزارش‌ها")); rss.href = url("feed.xml"); row.appendChild(rss);
    var copy = el("button", "yk-btn", L("Copy RSS address", "کپی نشانی RSS")); copy.type = "button";
    copy.addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(SITE + "feed.xml").then(function () {
        copy.textContent = L("RSS address copied ✓", "نشانی RSS کپی شد ✓"); setTimeout(function () { copy.textContent = L("Copy RSS address", "کپی نشانی RSS"); }, 2000);
      });
    });
    row.appendChild(copy); mount.appendChild(row);
    mount.appendChild(el("p", "yk-note", L("Add the RSS address to any feed reader (such as Feedly) so new reports reach you automatically. This site has no email form; your email address is not collected anywhere.", "نشانی RSS را در هر برنامه‌ی خبرخوانی (مثل Feedly) اضافه کنید تا گزارش تازه خودکار به دستتان برسد. این سایت فرم ایمیل ندارد؛ نشانی ایمیل شما هیچ‌جا جمع نمی‌شود.")));
  });

/* ---------- Comments: EchoThread guest comments + Persian UI layer ----------
     Guest commenting is on; every comment is spam-filtered and manually
     approved before it appears (site settings in EchoThread).
     EchoThread has no Persian locale, so the widget chrome is translated
     here. Only interface strings are touched: comment bodies, author names,
     link previews and profile text are excluded by selector. */
  var ET = { shortname: "yekrooz-dar-gozashteh-github-io", key: "QgQdjxZ6RsFkghgR5mkVI-vXAvtoWmVWlU4Vqsbftow" };
  var FA_UI = {
    "Post": "ارسال نظر", "Post comment": "ارسال نظر", "Send": "ارسال",
    "Write a comment": "نوشتن نظر", "Write a comment…": "نظرتان را بنویسید…",
    "Your name": "نام شما",
    "Email (optional, never shown)": "ایمیل (اختیاری، نمایش داده نمی‌شود)",
    "Email (optional, never shown publicly)": "ایمیل (اختیاری، هرگز عمومی نمایش داده نمی‌شود)",
    "Guest": "مهمان", "Anonymous": "ناشناس", "Someone": "کسی",
    "Reply": "پاسخ", "Share": "اشتراک‌گذاری", "Report": "گزارش تخلف",
    "Like": "پسندیدن", "Love": "دوست دارم", "Haha": "خنده", "Angry": "عصبانی",
    "Sad": "غمگین", "Fire": "آتشین",
    "Cancel": "انصراف", "Save": "ذخیره", "Edit": "ویرایش", "Delete": "حذف",
    "Delete this comment?": "این نظر حذف شود؟", "[deleted]": "[حذف شده]",
    "(edited)": "(ویرایش شده)", "Pending": "در انتظار تأیید", "Spam": "هرزنامه",
    "Owner": "صاحب سایت", "Verified owner": "صاحب تأییدشده سایت",
    "Verified site owner": "صاحب تأییدشده سایت",
    "Pinned by moderator": "سنجاق‌شده توسط مدیر", "Pin to top": "سنجاق در بالا",
    "Unpin from top": "برداشتن سنجاق", "Pinned to top of thread.": "در بالای گفت‌وگو سنجاق شد.",
    "Unpinned.": "سنجاق برداشته شد.", "More options": "گزینه‌های بیشتر",
    "Hide replies": "پنهان‌کردن پاسخ‌ها", "View replies": "دیدن پاسخ‌ها",
    "No comments yet": "هنوز نظری نیست",
    "Be the first to comment": "نخستین نظر را شما بنویسید",
    "Start the conversation — your thoughts will appear here.": "گفت‌وگو را شروع کنید — دیدگاه شما اینجا می‌آید.",
    "Loading comments": "در حال بارگذاری نظرها", "Loading…": "در حال بارگذاری…",
    "Just now": "همین حالا",
    "Newest": "تازه‌ترین", "Oldest": "قدیمی‌ترین", "Best": "بهترین",
    "Most liked": "پرپسندترین", "Most replied": "پرپاسخ‌ترین",
    "Newest comments first.": "تازه‌ترین نظرها اول.",
    "Oldest comments first.": "قدیمی‌ترین نظرها اول.",
    "Top-rated comments first.": "نظرهای با امتیاز بالاتر اول.",
    "Most liked first.": "پرپسندترین‌ها اول.",
    "Most discussed first.": "پرگفت‌وگوترین‌ها اول.",
    "Sign in to join the discussion": "برای پیوستن به گفت‌وگو وارد شوید",
    "Comment, react, and follow replies in the conversation.": "نظر بدهید، واکنش نشان دهید و پاسخ‌ها را در گفت‌وگو دنبال کنید.",
    "or sign in": "یا وارد شوید", "Sign in (optional)": "ورود (اختیاری)",
    "Sign out": "خروج", "Signed in as": "وارد شده‌اید با نام",
    "Optional. Sign in to react to comments, get notified of replies, and post under a name that's yours.": "اختیاری است. برای واکنش به نظرها، باخبرشدن از پاسخ‌ها و نوشتن با نام خودتان وارد شوید.",
    "Secure OAuth sign-in — we'll never post on your behalf.": "ورود امن OAuth — هرگز از طرف شما چیزی منتشر نمی‌کنیم.",
    "Sign-in is currently unavailable on this site.": "ورود در حال حاضر در این سایت در دسترس نیست.",
    "We couldn't reach that server. Check the address and try again.": "به آن سرور نرسیدیم. نشانی را بررسی و دوباره تلاش کنید.",
    "Connect your EchoThread account": "اتصال حساب EchoThread",
    "EchoThread account": "حساب EchoThread", "EchoThread session": "نشست EchoThread",
    "Approve the connection in the EchoThread window.": "اتصال را در پنجره EchoThread تأیید کنید.",
    "Thanks! Your comment is in the queue — our spam filter and a moderator review guest comments before they appear.": "ممنون! نظر شما در صف بررسی است؛ پیش از نمایش، فیلتر هرزنامه و مدیر آن را بررسی می‌کنند.",
    "Your comment has been submitted and is awaiting moderation.": "نظر شما ثبت شد و در انتظار تأیید است.",
    "Comment cannot be empty.": "نظر نمی‌تواند خالی باشد.",
    "Please add your name to comment as a guest.": "برای نظر دادن به‌عنوان مهمان، نامتان را بنویسید.",
    "Please enter a valid email or leave it blank.": "ایمیل درست بنویسید یا آن را خالی بگذارید.",
    "Please sign in to comment.": "برای نظر دادن وارد شوید.",
    "Only image files can be attached.": "فقط فایل عکس می‌توان پیوست کرد.",
    "Comments by": "نظرها با", "· Share": "· اشتراک‌گذاری",
    "Guest · Sign in (optional)": "مهمان · ورود (اختیاری)",
    "Comments by EchoThread": "نظرها با EchoThread", "Privacy": "حریم خصوصی",
    "Feedback": "بازخورد", "Tell EchoThread what you think": "نظرتان را به EchoThread بگویید",
    "How does commenting feel?": "نظر دادن چطور است؟",
    "Not great": "خوب نیست", "It's okay": "بد نیست", "Love it": "عالی است",
    "Don't ask again": "دیگر نپرس", "Your note": "یادداشت شما",
    "What's working, what isn't, what would you change?": "چه چیزی خوب است، چه چیزی نیست، چه چیزی را عوض می‌کنید؟",
    "Enjoying the conversation? Tell EchoThread how commenting feels.": "از گفت‌وگو لذت می‌برید؟ به EchoThread بگویید نظر دادن چطور است.",
    "Goes to the team behind this comment box, not to this site.": "به تیم سازنده این بخش نظر می‌رود، نه به این سایت.",
    "Thanks — the EchoThread team reads every note.": "ممنون — تیم EchoThread همه یادداشت‌ها را می‌خواند.",
    "See your feedback": "دیدن بازخورد شما",
    "Attach screenshot": "پیوست‌کردن اسکرین‌شات", "Remove screenshot": "حذف اسکرین‌شات",
    "Screenshots must be PNG, JPEG or WebP, up to 2 MB.": "اسکرین‌شات باید PNG، JPEG یا WebP و حداکثر ۲ مگابایت باشد.",
    "We couldn't send that. Your message is still here — try again.": "ارسال ممکن نشد. پیام شما همین‌جا مانده است — دوباره تلاش کنید.",
    "You've sent a lot of feedback in the last hour — please try again later.": "در یک ساعت گذشته بازخورد زیادی فرستاده‌اید — لطفاً بعداً تلاش کنید.",
    "Dismiss": "بستن", "Dismiss notification": "بستن اعلان", "Close": "بستن",
    "Add emoji": "افزودن ایموجی", "Insert emoji": "درج ایموجی", "Emoji picker": "انتخاب ایموجی",
    "Add a GIF": "افزودن GIF", "Add photo": "افزودن عکس", "Attach an image": "پیوست‌کردن عکس",
    "Format text": "قالب‌بندی متن", "Bold": "پررنگ", "Italic": "کج",
    "Strikethrough": "خط‌خورده", "Spoiler": "اسپویلر",
    "Bold — Ctrl+B  ·  **text**": "پررنگ — Ctrl+B  ·  **متن**",
    "Italic — Ctrl+I  ·  _text_": "کج — Ctrl+I  ·  _متن_",
    "Strikethrough — Ctrl+Shift+S  ·  ~~text~~": "خط‌خورده — Ctrl+Shift+S  ·  ~~متن~~",
    "Spoiler — Ctrl+Shift+X  ·  ||text||": "اسپویلر — Ctrl+Shift+X  ·  ||متن||",
    "Format: **bold** · _italic_ · ~~strike~~ · ||spoiler||": "قالب‌بندی: **پررنگ** · _کج_ · ~~خط‌خورده~~ · ||اسپویلر||",
    "Spoiler — press Enter or Space to reveal": "اسپویلر — برای دیدن Enter یا Space را بزنید",
    "Spoiler revealed — press Escape to hide": "اسپویلر آشکار شد — برای پنهان‌کردن Escape را بزنید",
    "Remove GIF": "حذف GIF", "Remove attached image": "حذف عکس پیوست‌شده",
    "Remove image": "حذف عکس", "Image preview": "پیش‌نمایش عکس",
    "Close image preview": "بستن پیش‌نمایش عکس", "Attached image": "عکس پیوست‌شده",
    "Attached GIF": "GIF پیوست‌شده", "GIF unavailable": "GIF در دسترس نیست",
    "Couldn't load GIFs": "بارگذاری GIFها ممکن نشد", "via KLIPY": "از KLIPY",
    "Search GIFs": "جست‌وجوی GIF", "Search": "جست‌وجو",
    "Drop image to attach": "عکس را اینجا رها کنید تا پیوست شود",
    "Full size image": "عکس با اندازه کامل",
    "Image link": "پیوند عکس", "Paste image link": "چسباندن پیوند عکس",
    "Upload from device": "بارگذاری از دستگاه", "Add": "افزودن",
    "Couldn't upload the image. Please try again.": "بارگذاری عکس ممکن نشد. دوباره تلاش کنید.",
    "Images can't be added when commenting as a guest.": "در حالت مهمان نمی‌توان عکس افزود.",
    "Sign in to add images. Your comment stays right here.": "برای افزودن عکس وارد شوید. نظر شما همین‌جا می‌ماند.",
    "Your sign-in has expired. Sign in again to add images.": "نشست ورود شما پایان یافته است. برای افزودن عکس دوباره وارد شوید.",
    "That image is too large. Try a smaller one.": "آن عکس خیلی بزرگ است. عکس کوچک‌تری امتحان کنید.",
    "Too many uploads in a row. Wait a minute and try again.": "بارگذاری‌های پیاپی زیاد شده است. یک دقیقه صبر کنید و دوباره تلاش کنید.",
    "That file type isn't supported. Use a JPEG, PNG, GIF or WebP image.": "آن نوع فایل پشتیبانی نمی‌شود. عکس JPEG، PNG، GIF یا WebP بفرستید.",
    "Couldn't reach the server. Check your connection and try again.": "به سرور نرسیدیم. اتصال را بررسی و دوباره تلاش کنید.",
    "We couldn't load an image from that link.": "از آن پیوند عکسی بارگذاری نشد.",
    "We couldn't find an image at that link. Try a direct image link.": "در آن پیوند عکسی پیدا نشد. پیوند مستقیم عکس را امتحان کنید.",
    "That link can't be used.": "از آن پیوند نمی‌توان استفاده کرد.",
    "Notifications": "اعلان‌ها", "Mark all read": "همه را خوانده‌شده کن",
    "You're all caught up.": "اعلان تازه‌ای ندارید.",
    "Couldn't load notifications.": "بارگذاری اعلان‌ها ممکن نشد.",
    "new activity": "فعالیت تازه", "mentioned you": "شما را نام برد",
    "comment awaiting your review": "نظری در انتظار بررسی شما",
    "replied to your comment": "به نظر شما پاسخ داد",
    "spam comment caught": "نظر هرزنامه گرفته شد",
    "Comment hidden — you've muted this user.": "نظر پنهان است — این کاربر را بی‌صدا کرده‌اید.",
    "Show anyway": "با این حال نشان بده",
    "Link copied to clipboard": "پیوند کپی شد",
    "View profile": "دیدن نمایه", "Close profile": "بستن نمایه", "Edit profile": "ویرایش نمایه",
    "Sign in to rate": "برای امتیازدادن وارد شوید",
    "Comments are paused on this site.": "نظرها در این سایت موقتاً بسته است.",
    "This thread is closed. New comments are disabled.": "این گفت‌وگو بسته است. نظر تازه پذیرفته نمی‌شود.",
    "Comments close automatically on older posts. This discussion is now read-only.": "نظرها در نوشته‌های قدیمی خودکار بسته می‌شوند. این گفت‌وگو اکنون فقط خواندنی است.",
    "Comments couldn't load": "نظرها بارگذاری نشد",
    "Something unexpected happened while loading the discussion.": "هنگام بارگذاری گفت‌وگو خطای پیش‌بینی‌نشده‌ای رخ داد.",
    "Can't reach the comments server": "به سرور نظرها نمی‌رسیم",
    "Your connection dropped or our service is briefly unreachable. Check your internet and try again.": "اتصال شما قطع شده یا سرویس ما موقتاً در دسترس نیست. اینترنت را بررسی و دوباره تلاش کنید.",
    "Comments are temporarily unavailable": "نظرها موقتاً در دسترس نیست",
    "We're having a brief issue on our end. This usually clears within a minute.": "مشکل کوتاهی از سمت ماست و معمولاً ظرف یک دقیقه برطرف می‌شود.",
    "Slow down a moment": "کمی آهسته‌تر",
    "Too many requests from this page. Try again in a few seconds.": "درخواست از این صفحه زیاد شده است. چند ثانیه دیگر دوباره تلاش کنید.",
    "Try again": "تلاش دوباره", "Retrying…": "تلاش دوباره…",
    "Service status": "وضعیت سرویس", "Fix instructions": "راهنمای اصلاح",
    "Embed setup needed": "راه‌اندازی جاسازی لازم است",
    "Network error": "خطای شبکه", "Invalid response": "پاسخ نامعتبر",
    "Request not permitted": "درخواست مجاز نیست",
    "Only you see this: your site is on the free plan.": "فقط شما می‌بینید: سایت شما در پلن رایگان است.",
    "Preview without badge": "پیش‌نمایش بدون نشان"
  };
  var FA_PATTERNS = [
    [/^(\d+) Comments?$/, function (m) { return faDigits(m[1]) + " نظر"; }],
    [/^View (\d+) repl(?:y|ies)$/, function (m) { return "دیدن " + faDigits(m[1]) + " پاسخ"; }],
    [/^Load more comments \((\d+) remaining\)$/, function (m) { return "نظرهای بیشتر (" + faDigits(m[1]) + " نظر دیگر)"; }],
    [/^Replying to (.+), tap to cancel$/, function (m) { return "پاسخ به " + m[1] + "، برای لغو بزنید"; }],
    [/^Replying to (.+)\. Tap to view parent\.$/, function (m) { return "پاسخ به " + m[1] + ". برای دیدن نظر اصلی بزنید."; }],
    [/^Replying to (.+)$/, function (m) { return "پاسخ به " + m[1]; }],
    [/^Mute (.+)$/, function (m) { return "بی‌صدا کردن " + m[1]; }],
    [/^Unmute (.+)$/, function (m) { return "صدادار کردن " + m[1]; }],
    [/^Muted (.+)\. You won't see their comments\.$/, function (m) { return m[1] + " بی‌صدا شد. نظرهای او را نمی‌بینید."; }],
    [/^View (.+)'s profile$/, function (m) { return "دیدن نمایه " + m[1]; }],
    [/^Verified site owner of (.+)$/, function (m) { return "صاحب تأییدشده سایت " + m[1]; }],
    [/^Verified owner of (.+)$/, function (m) { return "صاحب تأییدشده " + m[1]; }],
    [/^Rated (\d+) out of 5$/, function (m) { return "امتیاز " + m[1] + " از ۵"; }],
    [/^Comments are paused on this site until (.+)\.$/, function (m) { return "نظرها در این سایت تا " + m[1] + " بسته است."; }],
    [/^Couldn't sign you in with (.+)\. Please try again\.$/, function (m) { return "ورود با " + m[1] + " ممکن نشد. دوباره تلاش کنید."; }],
    [/^Continue with (.+)$/, function (m) { return "ادامه با " + m[1]; }],
    [/^Sign in with (.+)$/, function (m) { return "ورود با " + m[1]; }],
    [/^View on (.+)$/, function (m) { return "دیدن در " + m[1]; }],
    [/^View post on (.+) →$/, function (m) { return "دیدن نوشته در " + m[1] + " ←"; }],
    [/^(\d+) seconds? ago$/, function (m) { return m[1] + " ثانیه پیش"; }],
    [/^(\d+) minutes? ago$/, function (m) { return m[1] + " دقیقه پیش"; }],
    [/^(\d+) hours? ago$/, function (m) { return m[1] + " ساعت پیش"; }],
    [/^(\d+) days? ago$/, function (m) { return m[1] + " روز پیش"; }],
    [/^(\d+) weeks? ago$/, function (m) { return m[1] + " هفته پیش"; }],
    [/^(\d+) months? ago$/, function (m) { return m[1] + " ماه پیش"; }],
    [/^(\d+) years? ago$/, function (m) { return m[1] + " سال پیش"; }],
    [/^a minute ago$/, function () { return "یک دقیقه پیش"; }],
    [/^an hour ago$/, function () { return "یک ساعت پیش"; }],
    [/^yesterday$/, function () { return "دیروز"; }]
  ];
  function faDigits(s) { return String(s).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); }
  function faUIText(raw) {
    var t = raw.trim();
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(FA_UI, t)) return FA_UI[t];
    for (var i = 0; i < FA_PATTERNS.length; i++) {
      var m = t.match(FA_PATTERNS[i][0]);
      if (m) return FA_PATTERNS[i][1](m);
    }
    return null;
  }
  var ET_SKIP = ".et-comment-text,.et-comment-author,.et-mention,.et-link-preview,.et-yt-card,.et-media-embed,.et-bell-item-preview,.et-profile-name,.et-profile-bio,.et-link-preview-title,.et-link-preview-desc";
  function localizeWidget(root) {
    if (!root || IS_EN) return;
    root.querySelectorAll("[placeholder],[aria-label],[title],[data-placeholder]").forEach(function (node) {
      if (node.closest && node.closest(ET_SKIP)) return;
      ["placeholder", "aria-label", "title", "data-placeholder"].forEach(function (attr) {
        var v = node.getAttribute(attr);
        if (!v) return;
        var fa = faUIText(v);
        if (fa && fa !== v) node.setAttribute(attr, fa);
      });
    });
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(function (node) {
      var parent = node.parentElement;
      if (!parent || (parent.closest && parent.closest(ET_SKIP))) return;
      if (parent.closest && parent.closest("script,style,textarea,input")) return;
      var fa = faUIText(node.nodeValue);
      if (fa) {
        var lead = node.nodeValue.match(/^\s*/)[0], trail = node.nodeValue.match(/\s*$/)[0];
        var next = lead + fa + trail;
        if (next !== node.nodeValue) node.nodeValue = next;
      }
    });
  }
  document.querySelectorAll("[data-yk-comments]").forEach(function (mount) {
    var slug = location.pathname.replace(/\/+$/, "").split("/").pop() || "home";
    mount.classList.add("yk", "yk-comments");
    mount.setAttribute("dir", IS_EN ? "ltr" : "rtl");
    mount.appendChild(el("h2", "yk-title", L("Comments and discussion", "نظر و گفت‌وگو")));
    mount.appendChild(el("p", "yk-note", L("You can comment as a guest with just your name — no account needed. Comments appear after approval.", "نظر بدون ساخت حساب و فقط با نامتان ثبت می‌شود و پس از تأیید نمایش داده می‌شود.")));
    var box = document.createElement("div");
    box.id = "echothread";
    box.setAttribute("data-shortname", ET.shortname);
    box.setAttribute("data-api-key", ET.key);
    box.setAttribute("data-identifier", (IS_EN ? "en-" : "fa-") + slug);
    box.setAttribute("data-page-url", SITE + (IS_EN ? "en/" : "") + slug + "/");
    box.setAttribute("data-page-title", document.title);
    box.setAttribute("data-theme-source", "--yk-bg");
    box.setAttribute("dir", IS_EN ? "ltr" : "rtl");
    mount.appendChild(box);
    var observer = new MutationObserver(function () {
      observer.disconnect();
      localizeWidget(box);
      observer.observe(box, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title", "data-placeholder"] });
    });
    observer.observe(box, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title", "data-placeholder"] });
    /* the success toast is appended to <body>, outside the mount */
    var toastObserver = new MutationObserver(function (records) {
      records.forEach(function (r) {
        r.addedNodes.forEach(function (n) {
          if (n.nodeType === 1 && n.classList && n.classList.contains("et-toast")) {
            n.setAttribute("dir", "rtl");
            localizeWidget(n);
          }
        });
      });
    });
    toastObserver.observe(document.body, { childList: true });
    var script = document.createElement("script");
    script.src = "https://cdn.echothread.io/widget.js";
    script.async = true;
    mount.appendChild(script);
  });
})();
