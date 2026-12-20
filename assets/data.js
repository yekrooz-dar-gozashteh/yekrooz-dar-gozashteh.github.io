/* یه روز در گذشته — داده‌ی مشترک موزه
   Generated from data.json (real homepage data). Do not invent entries here:
   regenerate from data.json when the source data changes.
   Paths are root-relative WITHOUT a leading slash, e.g. "paleo-ep1/",
   "images/card-paleo-1.jpg". Resolve them with window.MuseumUrl(path),
   which prefixes window.MUSEUM_BASE ("" on root pages, "../" one level
   down, "../../" two levels down). Pages MUST set window.MUSEUM_BASE
   before loading this file; if they do not, it is inferred from this
   script's own URL. */
(function () {
  "use strict";
  if (typeof window.MUSEUM_BASE !== "string") {
    var s = document.currentScript;
    var src = s && s.src ? s.src : "";
    var marker = "assets/data.js";
    var i = src.lastIndexOf(marker);
    window.MUSEUM_BASE = i >= 0 ? src.slice(0, i) : "";
  }
  window.MuseumUrl = function (path) {
    if (!path) return window.MUSEUM_BASE || "./";
    if (/^(https?:)?\/\//i.test(path) || path.charAt(0) === "#" ||
        path.charAt(0) === "/" || /^data:/i.test(path)) return path;
    return (window.MUSEUM_BASE || "") + path;
  };
})();
window.MUSEUM_DATA = {
  "about_fa": [
    "«یه روز در گذشته» یک سری مستند تاریخی فارسی است که تاریخ بشر را به ترتیب زمان روایت می‌کند؛ از نخستین ابزار سنگی تا دنیای امروز. هر قسمت یک داستان است، نه یک مقاله‌ی تصویری: شخصیت‌ها، مردم عادی و جهانی که هم‌زمان در آن سوی زمین جریان داشته.",
    "این سایت موزه‌ی مجازی همان سری است. برای هر قسمت، گزارش پژوهشی کاملش اینجاست: منابع، تصاویر واقعی و مستندات موزه‌ای، خط زمانی، نکته‌های مورد اختلاف میان پژوهندگان و «همزمان در جهان». هرجا تاریخ یا ادعایی مورد مناقشه است، همان‌جا مشخص شده؛ دقت تاریخی بر جذابیت مقدم است."
  ],
  "eras": [
    {
      "accent": "#d99a3d",
      "en": "Paleolithic",
      "fa": "پارینه‌سنگی",
      "id": "paleolithic",
      "img": "images/era-paleo.png",
      "range_fa": "۳٫۳ میلیون تا ۱۱٬۷۰۰ سال پیش",
      "status": "active",
      "url": "eras/paleolithic/"
    },
    {
      "accent": "#7fae5a",
      "en": "Neolithic",
      "fa": "نوسنگی",
      "id": "neolithic",
      "img": "images/era-neo.png",
      "range_fa": "۱۴ هزار سال پیش تا ۳٫۴ هزار پیش از میلاد",
      "status": "active",
      "url": "eras/neolithic/"
    },
    {
      "accent": "#3fa7a0",
      "en": "Bronze Age",
      "fa": "عصر برنز",
      "id": "bronze",
      "img": "images/era-bronze.png",
      "range_fa": "۴ هزار تا ۱٫۴ هزار پیش از میلاد",
      "status": "active",
      "url": "eras/bronze/"
    },
    {
      "accent": "#b07cc6",
      "en": "Ancient Era",
      "fa": "دوره‌های باستانی",
      "id": "ancient",
      "img": "images/era-ancient.png",
      "range_fa": "۱٫۲ هزار تا ۵۰۰ پیش از میلاد",
      "status": "soon",
      "url": "eras/ancient/"
    },
    {
      "accent": "#6f9fd8",
      "en": "Classical Age",
      "fa": "دوران کلاسیک",
      "id": "classical",
      "img": "images/era-classic.png",
      "range_fa": "۵۰۰ پیش از میلاد تا ۴۷۶ میلادی",
      "status": "soon",
      "url": "eras/classical/"
    },
    {
      "accent": "#c65d4e",
      "en": "Middle Ages",
      "fa": "دوران میانه",
      "id": "medieval",
      "img": "images/era-medieval.png",
      "range_fa": "۴۷۶ تا ۱۴۹۲ میلادی",
      "status": "soon",
      "url": "eras/medieval/"
    },
    {
      "accent": "#d8c26f",
      "en": "Modern Age",
      "fa": "دوران جدید",
      "id": "modern",
      "img": "images/era-modern.png",
      "range_fa": "۱۴۹۲ تا ۱۹۴۵ میلادی",
      "status": "soon",
      "url": "eras/modern/"
    },
    {
      "accent": "#8fd0c5",
      "en": "Contemporary Era",
      "fa": "دنیای معاصر",
      "id": "contemporary",
      "img": "images/era-contemp.png",
      "range_fa": "۱۹۴۵ تا امروز",
      "status": "soon",
      "url": "eras/contemporary/"
    }
  ],
  "instagram": "https://www.instagram.com/yekrooz.dar.gozashteh/",
  "instagram_handle": "@yekrooz.dar.gozashteh",
  "reports": [
    {
      "date_fa": "~۳٫۳ میلیون سال پیش — ۱۱٬۷۰۰ سال پیش",
      "episode": "مقدمه",
      "era": "paleolithic",
      "img": "images/card-paleo-intro.jpg",
      "season": 1,
      "slug": "paleo-intro",
      "subtitle_fa": "نمای کلی فصل پارینه‌سنگی",
      "title_fa": "معرفی فصل",
      "url": "paleo-intro/",
      "status": "published"
    },
    {
      "date_fa": "~۳٫۳ میلیون سال پیش",
      "episode": 1,
      "era": "paleolithic",
      "img": "images/card-paleo-1.jpg",
      "season": 1,
      "slug": "paleo-ep1",
      "subtitle_fa": "نخستین ابزارهای انسان",
      "title_fa": "ابزار سنگی",
      "url": "paleo-ep1/",
      "status": "published"
    },
    {
      "date_fa": "~۱ میلیون سال پیش",
      "episode": 2,
      "era": "paleolithic",
      "img": "images/card-paleo-2.jpg",
      "season": 1,
      "slug": "paleo-ep2",
      "subtitle_fa": "تسخیر آتش",
      "title_fa": "آتش",
      "url": "paleo-ep2/",
      "status": "published"
    },
    {
      "date_fa": "~۴۵٬۰۰۰ سال پیش",
      "episode": 3,
      "era": "paleolithic",
      "img": "images/card-paleo-3.jpg",
      "season": 1,
      "slug": "paleo-ep3",
      "subtitle_fa": "شکار بزرگ‌ترین جانور عصر یخبندان",
      "title_fa": "شکار ماموت",
      "url": "paleo-ep3/",
      "status": "published"
    },
    {
      "date_fa": "~۴۵٬۰۰۰ سال پیش",
      "episode": 4,
      "era": "paleolithic",
      "img": "images/card-paleo-4.jpg",
      "season": 1,
      "slug": "paleo-ep4",
      "subtitle_fa": "برخورد دو انسان",
      "title_fa": "نئاندرتال‌ها در برابر انسان خردمند",
      "url": "paleo-ep4/",
      "status": "published"
    },
    {
      "date_fa": "~۵۱٬۲۰۰ سال پیش",
      "episode": 5,
      "era": "paleolithic",
      "img": "images/card-paleo-5.jpg",
      "season": 1,
      "slug": "paleo-ep5",
      "subtitle_fa": "نخستین نقاشی‌های انسان",
      "title_fa": "هنر غار",
      "url": "paleo-ep5/",
      "status": "published"
    },
    {
      "date_fa": "~۱۰۰٬۰۰۰ سال پیش",
      "episode": 6,
      "era": "paleolithic",
      "img": "images/card-paleo-6.jpg",
      "season": 1,
      "slug": "paleo-ep6",
      "subtitle_fa": "نخستین آیین‌های خاکسپاری",
      "title_fa": "تدفین",
      "url": "paleo-ep6/",
      "status": "published"
    },
    {
      "date_fa": "~۷۰٬۰۰۰ سال پیش",
      "episode": 7,
      "era": "paleolithic",
      "img": "images/card-paleo-7.jpg",
      "season": 1,
      "slug": "paleo-ep7",
      "subtitle_fa": "سفر انسان به سراسر جهان",
      "title_fa": "مهاجرت بزرگ",
      "url": "paleo-ep7/",
      "status": "published"
    },
    {
      "date_fa": "پارینه‌سنگی پسین",
      "episode": 8,
      "era": "paleolithic",
      "img": "images/card-paleo-8.jpg",
      "season": 1,
      "slug": "paleo-ep8",
      "subtitle_fa": "از اشاره تا سخن",
      "title_fa": "زبان",
      "url": "paleo-ep8/",
      "status": "published"
    },
    {
      "date_fa": "~۴۲٬۰۰۰ سال پیش",
      "episode": 9,
      "era": "paleolithic",
      "img": "images/card-paleo-9.jpg",
      "season": 1,
      "slug": "paleo-ep9",
      "subtitle_fa": "ماهیگیری و ابزارهای استخوانی",
      "title_fa": "ماهیگیری",
      "url": "paleo-ep9/",
      "status": "published"
    },
    {
      "date_fa": "~۱۴٬۰۰۰ سال پیش",
      "episode": 1,
      "era": "neolithic",
      "img": "images/card-neo-1.jpg",
      "season": 2,
      "slug": "neolithic-ep1",
      "subtitle_fa": "از پایان عصر یخبندان تا ناتوفی‌ها",
      "title_fa": "یخ‌ها عقب می‌نشینند",
      "url": "neolithic-ep1/",
      "status": "published"
    },
    {
      "date_fa": "~۱۵۲۵–۱۴۷۹ پیش از میلاد",
      "episode": 14,
      "era": "bronze",
      "img": "images/card-bronze-14-kings.jpg",
      "season": 3,
      "slug": "three-kings",
      "subtitle_fa": "آمنحوتپ اول، تحوتموس اول و تحوتموس دوم — مصر امپراتوری می‌شود",
      "title_fa": "سه پادشاه",
      "url": "three-kings/",
      "status": "published"
    },
    {
      "date_fa": "۱۴۷۹–۱۴۵۸ پیش از میلاد",
      "episode": 15,
      "era": "bronze",
      "img": "images/feat-egypt.jpg",
      "season": 3,
      "slug": "hatshepsut",
      "subtitle_fa": "زنی که فرعون شد — داستان کامل، با منابع و جزئیات",
      "title_fa": "هتشپسوت",
      "url": "hatshepsut/",
      "status": "published"
    }
  ],
  "site": "https://yekrooz-dar-gozashteh.github.io/",
  "upcoming": [
    {
      "date_fa": "~۹٬۶۰۰ پیش از میلاد",
      "episode": 2,
      "era": "neolithic",
      "img": "images/card-neo-2.jpg",
      "season": 2,
      "subtitle_fa": "گوبکلی‌تپه و اریحا",
      "title_fa": "نخستین بناهای بزرگ",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۹٬۵۰۰ پیش از میلاد",
      "episode": 3,
      "era": "neolithic",
      "img": "images/card-neo-3.jpg",
      "season": 2,
      "subtitle_fa": "از برداشت غلات وحشی تا هشت گیاه بنیان‌گذار",
      "title_fa": "دانه‌هایی که ماندند",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۱۱٬۰۰۰ سال پیش",
      "episode": 4,
      "era": "neolithic",
      "img": "images/card-neo-4.jpg",
      "season": 2,
      "subtitle_fa": "سگ نخست آمد — همراه، نه دام",
      "title_fa": "نخستین گله‌ها",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۸٬۸۰۰ پیش از میلاد",
      "episode": 5,
      "era": "neolithic",
      "img": "images/card-neo-5.jpg",
      "season": 2,
      "subtitle_fa": "از خانه‌ی گرد تا شهری بدون خیابان",
      "title_fa": "نخستین روستاها",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۹٬۰۰۰–۷٬۰۰۰ پیش از میلاد",
      "episode": 6,
      "era": "neolithic",
      "img": "images/card-neo-6.jpg",
      "season": 2,
      "subtitle_fa": "مراکز مستقل کشاورزی در سراسر جهان",
      "title_fa": "پیچیدگی",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۷٬۰۰۰ پیش از میلاد",
      "episode": 7,
      "era": "neolithic",
      "img": "images/card-neo-7.jpg",
      "season": 2,
      "subtitle_fa": "سفال و ابزارهای تازه",
      "title_fa": "جعبه‌ابزار",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۵٬۰۰۰–۳٬۴۰۰ پیش از میلاد",
      "episode": 8,
      "era": "neolithic",
      "img": "images/card-neo-8.jpg",
      "season": 2,
      "subtitle_fa": "مگالیت‌ها و نخستین شهرها",
      "title_fa": "نوسنگی پسین — به‌سوی برنز",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۹٬۰۰۰–۵٬۰۰۰ پیش از میلاد",
      "episode": 9,
      "era": "neolithic",
      "img": "images/card-neo-9.jpg",
      "season": 2,
      "subtitle_fa": "وقتی صحرا سبز بود",
      "title_fa": "صحرا سبز",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۷٬۰۰۰ پیش از میلاد",
      "episode": 10,
      "era": "neolithic",
      "img": "images/card-neo-10.jpg",
      "season": 2,
      "subtitle_fa": "کشاورزی به اروپا می‌رسد",
      "title_fa": "کشاورزی به غرب می‌آید",
      "url": "eras/neolithic/",
      "status": "soon"
    },
    {
      "date_fa": "~۴٬۰۰۰ پیش از میلاد",
      "episode": 1,
      "era": "bronze",
      "img": "images/card-bronze-1.jpg",
      "season": 3,
      "subtitle_fa": "نخستین شهرها",
      "title_fa": "سومر",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۳٬۵۰۰ پیش از میلاد",
      "episode": 2,
      "era": "bronze",
      "img": "images/card-bronze-2.jpg",
      "season": 3,
      "subtitle_fa": "نخستین شهر بزرگ",
      "title_fa": "اوروک",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۳٬۵۰۰ پیش از میلاد",
      "episode": 3,
      "era": "bronze",
      "img": "images/card-bronze-3.jpg",
      "season": 3,
      "subtitle_fa": "از چرخ سفال تا کاروان‌های بازرگانی",
      "title_fa": "چرخ و تجارت",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۳٬۳۰۰ پیش از میلاد",
      "episode": 4,
      "era": "bronze",
      "img": "images/card-bronze-4.jpg",
      "season": 3,
      "subtitle_fa": "فلز برنز",
      "title_fa": "برنز",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲٬۷۰۰ پیش از میلاد",
      "episode": 5,
      "era": "bronze",
      "img": "images/card-bronze-5.jpg",
      "season": 3,
      "subtitle_fa": "پادشاه اوروک",
      "title_fa": "گیلگمش",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲۶۸۶–۲۱۸۱ پیش از میلاد",
      "episode": "ویژه",
      "era": "bronze",
      "img": "images/card-old-kingdom.svg",
      "season": 5,
      "subtitle_fa": "اهرام، آسمان و سازندگان واقعی",
      "title_fa": "پادشاهی کهن مصر",
      "url": "old-kingdom/",
      "status": "published"
    },
    {
      "date_fa": "~۲٬۶۰۰ پیش از میلاد",
      "episode": 6,
      "era": "bronze",
      "img": "images/card-bronze-6.jpg",
      "season": 3,
      "subtitle_fa": "گنجینه‌های اور",
      "title_fa": "مقبره‌های سلطنتی اور",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۳٬۲۰۰–۱٬۸۰۰ پیش از میلاد",
      "episode": "ویژه",
      "era": "bronze",
      "img": "images/card-bronze-special.jpg",
      "season": 3,
      "subtitle_fa": "قسمت ویژه",
      "title_fa": "شهر سوخته",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲٬۳۳۴ پیش از میلاد",
      "episode": 7,
      "era": "bronze",
      "img": "images/card-bronze-7.jpg",
      "season": 3,
      "subtitle_fa": "نخستین امپراتوری",
      "title_fa": "سارگون",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲٬۱۱۲ پیش از میلاد",
      "episode": 8,
      "era": "bronze",
      "img": "images/card-bronze-8.jpg",
      "season": 3,
      "subtitle_fa": "بازسازی سومر",
      "title_fa": "اور-نامو",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲۰۳۰–۱۵۵۰ پیش از میلاد",
      "episode": "ویژه",
      "era": "bronze",
      "img": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/%C3%84gyptisches_Museum_Kairo_2019-11-09_Mentuhotep_II_01.jpg/960px-%C3%84gyptisches_Museum_Kairo_2019-11-09_Mentuhotep_II_01.jpg",
      "season": 3,
      "subtitle_fa": "قسمت ویژه",
      "title_fa": "پادشاهی میانه و هیکسوس‌ها",
      "url": "middle-kingdom/",
      "status": "published"
    },
    {
      "date_fa": "~۲٬۰۰۴ پیش از میلاد",
      "episode": 9,
      "era": "bronze",
      "img": "images/card-bronze-9.jpg",
      "season": 3,
      "subtitle_fa": "پایان یک دوران",
      "title_fa": "سقوط اور",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۲٬۰۰۰–۱۷۶۳ پیش از میلاد",
      "episode": 10,
      "era": "bronze",
      "img": "images/card-bronze-10.jpg",
      "season": 3,
      "subtitle_fa": "پس از سقوط اور",
      "title_fa": "ایسین-لارسا",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "۱۷۹۲–۱۷۵۰ پیش از میلاد",
      "episode": 11,
      "era": "bronze",
      "img": "images/card-bronze-11.jpg",
      "season": 3,
      "subtitle_fa": "قدرت از راه قانون",
      "title_fa": "حمورابی",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "۱۷۴۹–۱۷۱۲ پیش از میلاد",
      "episode": 12,
      "era": "bronze",
      "img": "images/card-bronze-12.jpg",
      "season": 3,
      "subtitle_fa": "امپراتوری پس از حمورابی",
      "title_fa": "سامسو-ایلونا",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۱۵۵۰ پیش از میلاد",
      "episode": 13,
      "era": "bronze",
      "img": "images/card-bronze-13.jpg",
      "season": 3,
      "subtitle_fa": "احمس و آزادی مصر",
      "title_fa": "آزادی مصر",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "۱۴۷۹–۱۴۲۵ پیش از میلاد",
      "episode": 16,
      "era": "bronze",
      "img": "images/card-bronze-16.jpg",
      "season": 3,
      "subtitle_fa": "پادشاهی که با جنگ امپراتوری را ساخت",
      "title_fa": "تحوتموس سوم",
      "url": "eras/bronze/",
      "status": "soon"
    },
    {
      "date_fa": "~۳٬۲۰۰–۵۳۹ پیش از میلاد",
      "episode": 17,
      "era": "bronze",
      "img": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Chogha_Zanbil2022-04-03_13.jpg/960px-Chogha_Zanbil2022-04-03_13.jpg",
      "season": 3,
      "subtitle_fa": "فصل برنز - قسمت ۱۷",
      "title_fa": "سرزمین ایلام",
      "url": "bronze-ep17/",
      "status": "published"
    }
  ]
};
