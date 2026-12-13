# ممیزی ۱۳ گزارش — مبنای ارتقای تجربه مطالعه (۲۰۲۶-۱۲-۱۳)

مبنا: نسخه‌ی زنده‌ی مخزن در HEAD `a9360b5`. سنجه‌ی حفظ محتوا برای هر گزارش: هش SHA-256 متن نرمال‌شده‌ی قابل مشاهده، شمار واژه، شمار تصویر و payload یکتای Base64، جدول، لینک خارجی. بعد از هر بازسازی همین سنجه‌ها دوباره اندازه‌گیری و مقایسه می‌شوند؛ کاهش هرکدام یعنی توقف و بررسی.

| گزارش | حجم | واژه | تصویر/یکتا | جدول | لینک خارجی | بخش h2 | آزمون | هش متن (کوتاه) |
|---|---|---|---|---|---|---|---|---|
| `paleo-intro` پارینه‌سنگی — مقدمه؛ معرفی فصل | 6.6MB | 3242 | 32/13 | 0 | 6 | 9 | دارد | `53d4eb1afa57` |
| `paleo-ep1` ابزار سنگی — قسمت ۱ فصل پارینه‌سنگی | 6.0MB | 3750 | 28/11 | 2 | 9 | 11 | دارد | `b2448df8cb4c` |
| `paleo-ep2` تسخیر آتش — قسمت ۲ فصل پارینه‌سنگی | 3.8MB | 4204 | 20/14 | 2 | 15 | 11 | دارد | `3f97af7076e7` |
| `paleo-ep3` شکار ماموت — قسمت ۳ فصل پارینه‌سنگی | 8.5MB | 4752 | 36/15 | 1 | 68 | 11 | دارد | `426cf06252c3` |
| `paleo-ep4` نئاندرتال‌ها در برابر انسان خردمند — قسمت ۴ فصل پارینه‌سنگی | 6.3MB | 4754 | 36/15 | 1 | 65 | 11 | دارد | `346e049fec9f` |
| `paleo-ep5` هنر غار — قسمت ۵ فصل پارینه‌سنگی | 8.2MB | 3838 | 34/14 | 1 | 65 | 11 | دارد | `623f01a79edf` |
| `paleo-ep6` تدفین — قسمت ۶ فصل پارینه‌سنگی | 10.6MB | 4313 | 36/15 | 1 | 63 | 11 | دارد | `29c68d615932` |
| `paleo-ep7` مهاجرت بزرگ — قسمت ۷ فصل پارینه‌سنگی | 9.0MB | 4464 | 34/14 | 0 | 56 | 11 | دارد | `11e714e94131` |
| `paleo-ep8` زبان — قسمت ۸ فصل پارینه‌سنگی | 3.0MB | 4473 | 32/14 | 1 | 60 | 11 | دارد | `c9d610ba1b65` |
| `paleo-ep9` ماهیگیری — قسمت ۹ فصل پارینه‌سنگی | 5.8MB | 4160 | 32/13 | 1 | 57 | 11 | دارد | `fcda32bc79e2` |
| `neolithic-ep1` یخ‌ها عقب می‌نشینند — قسمت ۱ فصل نوسنگی | 8.4MB | 4452 | 36/15 | 2 | 63 | 11 | دارد | `0b00733d6880` |
| `three-kings` سه پادشاه — از نیل تا فرات | 12.3MB | 5442 | 39/16 | 1 | 19 | 16 | دارد | `e7b38e1444b8` |
| `hatshepsut` هتشپسوت — زنی که فرعون شد | 8.0MB | 5588 | 38/16 | 1 | 27 | 14 | دارد | `b83363e47ae5` |

## یافته‌های ساختاری

- هر ۱۳ گزارش پوسته‌ی مشترک موزه (museum.css/js) و ساختار یکسان دارند: هیرو، اعداد کلیدی، فهرست مطالب با لینک لنگری به بخش‌ها، بخش‌های پیوسته (قسمت چه بود، صحنه‌ها، خط زمانی، همزمانی جهانی، اجماع/مناقشه، آزمون، آرشیو، منابع)، گزارش قبلی/بعدی و فوتر.
- ورق‌زدن اجباری کتاب در ۱۲ گزارش با یک اسکریپت زمان اجرا اعمال می‌شود که هیرو و بخش‌ها را به ورق تبدیل می‌کند؛ محتوای زیر آن در اصل پیوسته است. گزارش «زبان» (paleo-ep8) نسخه‌ی پوست با اسکرول داخلی و بدون اسکریپت کتاب است، اما استثنا نیست: دستور حامد (۲۰۲۶-۱۲-۱۳ ۱۵:۲۰) «زبان هم باید دقیقاً همین شکلی باشه نه اینکه فرق کنه» — در تعمیم، «زبان» دقیقاً با همان سیستم مطالعه و همان شکل بقیه بازسازی می‌شود و محتوایش با همان سنجه‌ی حفظ محتوا قبل/بعد اثبات می‌شود.
- CSS درون‌خطی هر گزارش شامل تم کتاب است؛ از جمله `body{overflow:hidden}` و ارتفاع ثابت که بدون اسکریپت کتاب، هیرو را فشرده می‌کند. سیستم مطالعه‌ی مشترک این قواعد را خنثی می‌کند.
- تصاویر تقریباً همه Base64 درون‌خطی‌اند و هر گزارش ۱۱ تا ۱۶ payload یکتا دارد که چندبار تکرار شده‌اند؛ استخراج به فایل مستقل و WebP مرحله‌ی بهینه‌سازی جداگانه است و در نمونه انجام نشده تا حفظ محتوا قابل اثبات بماند.
- حجم هر گزارش ۳٫۰ تا ۱۲٫۳ مگابایت است؛ بیشترشان از سقف ارسال کانکتور بزرگ‌ترند و انتشارشان با آپلود وب گیت‌هاب و راستی‌آزمایی اندازه انجام می‌شود.

## نمونه‌ی اول

«تسخیر آتش» (paleo-ep2): ساختار نماینده‌ی هر ۱۳ گزارش، کوچک‌ترین حجم، دارای جدول، آزمون، گالری و منابع. تبدیل نمونه فقط اسکریپت ورق‌زدن را حذف و سیستم مطالعه‌ی مشترک را اضافه می‌کند؛ هش متن قبل و بعد یکسان است.

## اصلاح QA هدر نمونه (۲۰۲۶-۱۲-۱۳)

بازبینی اسکرین‌شات نمونه سه ایراد نشان داد که در سیستم مشترک (`assets/report-reading.css`) اصلاح شدند، نه با وصله‌ی تک‌گزارشی: (۱) هدر دوتایی — پوسته‌ی موزه به‌همراه نوار قدیمی ثابت گزارش با واترمارک پهن روی نام برند و منو می‌افتاد؛ نوار قدیمی و خط پیشرفت تکراری در سیستم مطالعه حذف و نشان واترمارک در جای برند به‌صورت مهر گرد برش‌خورده کنار نام خوانای برند نشست. (۲) نوار کرم خالی زیر هدر و بالای نوار مطالعه از پس‌زمینه‌ی کرم تم روشن بود؛ تم روشن هویت تیره‌ی گزارش را حفظ می‌کند (قهوه‌ای عمیق گرم، نه کرم). (۳) منوی موبایل خوانا نبود چون قانون دیرتر پوسته (`.main-nav{display:flex}`) مخفی‌سازی موبایل را خنثی می‌کرد؛ در عرض ≤۱۰۲۴ فقط منوی کشویی می‌ماند. رندر واقعی موبایل ۳۹۰×۸۴۴ و دسکتاپ ۱۴۴۰×۹۰۰ در هر دو تم بررسی شد: هدر تمیز، بدون هم‌پوشانی و بدون نوار خالی؛ هش متن نمونه بدون تغییر ماند.

## بازطراحی اساسی بصری نمونه (دستور حامد ۲۰۲۶-۱۲-۱۳ ۱۵:۳۴)

حامد PR شماره ۴ را بررسی کرد: اصلاحات فنی مفیدند اما طراحی بصری نمونه (قهوه‌ای سوخته و نارنجی یکنواخت) با استاندارد تصویر مرجع فاصله داشت. سیستم مشترک به نسخه‌ی ۲ ارتقا یافت: هویت تالار موزه‌ی آبی عمیق با نور فیروزه‌ای، ویترین‌های شیشه‌ای، لهجه‌های شرابی/مسی/سبز/برنزی و متن کرم/عاجی؛ تم روشن واقعی عاجی با آبی عمیق. تصویر شاخص واقعی گزارش عنصر اصلی آغاز است (در موبایل اول و بزرگ، بدون برش)، عنوان طلایی و زیرعنوان فیروزه‌ای، چیپ‌های دوره/انتشار/زمان مطالعه (محاسبه‌شده از متن)/صدا، بدنه‌ی مستند تصویری با بخش‌های ویترینی و لهجه‌ی رنگی چرخشی، صحنه‌ها و کادرهای اطلاعاتی و نقل‌قول، جدول و خط زمانی و آزمون و منابع با طراحی اختصاصی، نوار پایین موبایل شناور و کوچک با فضای امن، تغییر اندازه‌ی متن، ناوبری فصل قبل/بعد و پیشرفت مطالعه. تم پوستی کتاب قدیمی در سیستم مشترک خنثی شد. فایل صوتی واقعی در گزارش «تسخیر آتش» وجود ندارد (فقط اشاره‌ی متنی به روایت و موسیقی قسمت است) و دکمه‌ی صوت ساختگی ساخته نشد. سنجه‌ی حفظ محتوا دوباره اثبات شد: هش متن یکسان با مبنا، ۴۲۰۴ واژه، ۱۴ تصویر یکتا، ۲ جدول، ۱۵ لینک خارجی. مرج و تعمیم به ۱۲ گزارش دیگر منتظر تأیید بصری حامد است؛ «زبان» هم دقیقاً با همین شکل بازسازی می‌شود.

## بازطراحی معماری بصری v3 (مأموریت جامع حامد، ۲۰۲۶-۱۲-۱۳ ۱۵:۵۰)
نمونه‌ی قبلی «هنوز نیازمند اصلاح» دانسته شد؛ این مرحله تغییر رنگ نیست، بازطراحی معماری بصری سیستم مشترک است:
- فصل‌ها از کادرهای متنی تکراری خارج شدند: گستره‌های باز مستند با سربرگ فصل بزرگ، ستون متن خوانا و جداسازی مویی؛ فقط اجزای واقعی نمایشگاهی (تصویر، جدول، آزمون، کادر نکته) قاب دارند.
- سربرگ: تصویر شاخص بزرگ سینمایی، اطلاعات در یک خط پالوده بدون برچسب پراکنده، دکمه‌ی شروع مطالعه و فهرست مطالب.
- فهرست با بخش جاری مشخص؛ در دسکتاپ ستون جانبی چسبان؛ پرش فهرست دقیقاً روی فصل می‌ایستد.
- نوار ابزار کوچک‌تر، هنگام اسکرول رو به پایین پنهان و رو به بالا آشکار، با درصد پیشرفت و فضای امن پایین صفحه.
- لایت‌باکس تصاویر مستند با زیرنویس و اعتبار، اشتراک‌گذاری واقعی در پایان ساخت‌یافته، جلوه‌ی ورود ظریف با احترام به reduced-motion.
- آزمایش واقعی در عرض‌های ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴، ۱۴۴۰: بدون اسکرول افقی، فهرست/اندازه متن/روشنایی/لایت‌باکس/آزمون/منابع/قبلی-بعدی بررسی شد.
- حفظ محتوا دوباره اثبات شد: هش متن یکسان با مبنا، ۴۲۰۴ واژه، ۱۴ تصویر یکتا، ۲ جدول، ۱۵ لینک خارجی.
- مرج و تعمیم به ۱۲ گزارش دیگر منتظر تأیید بصری حامد است؛ «زبان» هم دقیقاً با همین شکل بازسازی می‌شود.

## v4 — سبک منتخب حامد از تصویر مرجع (2026-12-13 16:12) + جلوه‌های ویژه ظریف
هیروی تمام‌عرض سینمایی تیره با تصویر واقعی غار قِسِم (نقطه کانونی دهانه غار؛ تصویر کامل در لایت‌باکس و اعتبار زیر هیرو)، عنوان بزرگ استخوانی، «قسمت ۲ — آتش»، زیرعنوان و خط تزئینی، نوار اطلاعات قرصی تیره با قاب طلایی و آیکون (دوره، انتشار واقعی، ویدیو، صدای واقعی روایت انگلیسی و موسیقی، زمان مطالعه محاسبه‌شده) و دکمه طلایی «شروع مطالعه»؛ فهرست ستون جانبی تیره با قاب طلایی و بخش جاری؛ کارت‌های پارشمن/استخوانی با قاب طلایی ظریف و تصویر کنار متن در دسکتاپ و دکمه «نمایش تصویر بزرگ»؛ خط زمانی با ستون طلایی و ایستگاه‌های لوزی؛ موبایل هیرو عمودی، اطلاعات دوشبکه‌ای، دکمه تمام‌عرض، کارت پارشمن.
جلوه‌ها: نور حجمی و هاله گرم کنترل‌شده روی هیرو با تنفس بسیار ملایم وینیت، ذرات اخگر ظریف (موبایل کمتر)، پارالاکس ملایم تصویر هیرو (خاموش در prefers-reduced-motion و دستگاه ضعیف/ذخیره داده)، برق ظریف دکمه طلایی هنگام تعامل، ورود سینمایی بخش‌ها و کارت‌ها هنگام اسکرول با تأخیر پلکانی، سایه‌های طبیعی چندلایه. اسکرول طبیعی صفحه برگشت (حذف اسکرول داخلی بدنه) تا پیشرفت، ذخیره موقعیت و پارالاکس درست کار کنند.
حفظ محتوا: HTML نمونه در این مرحله دست نخورد؛ هش متن 3f97af7076e7…، ۴٬۲۰۴ کلمه، ۱۴ تصویر یکتا با هش‌های یکسان، ۲ جدول، ۱۵ لینک خارجی، ۱۱ تیتر اصلی.
آزمایش: عرض‌های ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴، ۱۴۴۰ بدون اسکرول افقی و بدون خطای JS؛ فهرست باز/بسته و فرود دقیق روی فصل با بخش جاری؛ اندازه متن، روشنایی، لایت‌باکس و Escape، آزمون تعاملی با بازخورد و امتیاز، پیشرفت مطالعه، پنهان/آشکار شدن نوار، پارالاکس اندازه‌گیری‌شده، منابع ۱۲ و لینک منابع ۱۱، قبلی/بعدی؛ در reduced-motion اخگر و ورود خاموش و محتوا کامل دیده می‌شود. فونت در محیط آزمایش آفلاین جایگزین است؛ سایت زنده فونت واقعی دارد. آزمایش واقعی آیفون/سافاری هنوز لازم است.

## v4.1 — دو اصلاح پیش از تحویل (نوار موبایل + تصویر شاخص سینمایی)
۱) نوار شناور مطالعه دیگر روی هیرو و دکمه «شروع مطالعه» نمی‌نشیند: در ابتدای صفحه و تا اسکرول از هیرو پنهان است، هنگام اسکرول رو به پایین پنهان می‌ماند، فقط با اسکرول رو به بالا در بدنه آشکار و پس از چند ثانیه بی‌حرکتی خودکار پنهان می‌شود؛ فضای امن پایین صفحه در همه عرض‌ها رزرو شده و دکمه دایره‌ای «بالا»ی پوسته موزه که روی متن می‌نشست حذف شد (نوار خودش «بالا» دارد). با اسکرین‌شات موبایل ابتدای صفحه و وسط بدنه اثبات شد دکمه و متن کامل دیده می‌شوند و در پنج عرض هم‌پوشانی نوار و دکمه صفر و اسکرول افقی نیست.
۲) تصویر شاخص از عکس کاوش غار قِسِم با نرده به استیل واقعی هوک همین قسمت (دست‌ها و مته چوبی آتش، از دارایی‌های قسمت) تغییر کرد تا به هیروی سینمایی مرجع حامد نزدیک شود؛ زیرنویس و اعتبارش صریح می‌گوید «بازسازی تصویری قسمت با هوش مصنوعی؛ عکس واقعی نیست». عکس کاوش حذف نشد: با همان زیرنویس و اعتبار CC BY-SA 3.0 به بدنه، صحنه ۴ (اجاق مرکزی قِسِم) منتقل شد. دو جمله گزارش که با این تغییر نادرست می‌شدند حداقل اصلاح شدند (استثنای هوک با برچسب روشن؛ ۱۴ عکس شواهد واقعی + تصویر شاخص بازسازی). تفاوت متنی با مبنا فقط همین‌ها و زیرنویس هیروست؛ ۴٬۲۴۴ کلمه (۴۰ کلمه افزوده: زیرنویس و اعتبار هیرو و اصلاح دو جمله)، ۱۵ تصویر یکتا (۱۴ عکس واقعی شواهد + هوک)، ۲ جدول، ۱۵ لینک خارجی، ۱۱ تیتر اصلی. مرج و تعمیم همچنان منتظر تأیید حامد.

## v5 — بازسازی وفادارانه به تصویر مرجع حامد (2026-12-13 16:30)
حامد اجرای v4 را «این سبک نیست و حدسی ساخته شده» دانست و واترمارک له‌شده را هم گرفت. بازسازی جزءبه‌جزء از روی مرجع:
- هیرو: صحنه عریض گردهمایی آدم‌ها دور آتش در غروب از نسخه فیلم قسمت (نه نمای نزدیک دست‌ها)، عنوان بزرگ سمت راست روی آسمان آرام، مسیر «خانه ‹ پارینه‌سنگی ‹ تسخیر آتش» بالای عنوان، «قسمت ۲ — آتش»، زیرعنوان یک‌خطی موجود گزارش و جداکننده شعله. ادامه پاراگراف زیرعنوان حذف نشد؛ عیناً به ابتدای فصل اول منتقل شد. اعتبار تصویر شاخص صریح روی هیرو.
- نوار اطلاعات باریک یک‌ردیفه چسبیده به پایین هیرو در دسکتاپ (ارتفاع ۶۴ تا ۶۸ پیکسل در عرض‌های ۷۶۸ تا ۱۴۴۰) با دکمه طلایی «شروع مطالعه» در یک سر و اقلام آیکون‌دار جداشده؛ موبایل سه ستون آیکون‌دار و دکمه تمام‌عرض.
- بدنه: فهرست ستون باریک تیره با تیتر «فهرست مطالب»، شماره و عنوان فصل‌ها و جداکننده؛ کارت دوشقه تصویر/متن پارشمن (مقدمه با عکس کاوش قِسِم و نشان «نمایش تصویر بزرگ» پایین تصویر)؛ تیتر هر فصل نوار تیره قاب طلایی با آیکون.
- خط زمانی: نوار تصویری تیره با ۸ ایستگاه تاریخ‌دار روی خط طلایی و اسکرول افقی، با داده واقعی گزارش.
- موبایل به ترتیب مرجع: تصویر بالا، عنوان زیر آن روی زمینه تیره، اطلاعات سه‌ستونه، دکمه طلایی، کارت تصویر، کارت پارشمن مقدمه.
- واترمارک: فایل واقعی خودش (images/logo-watermark.png، بنر ۵۶۰×۱۹۳) دیگر در قاب مربعی له نمی‌شود؛ نشان دایره‌ای آن با نسبت درست دایره‌ای ۵۴×۵۴ دسکتاپ و ۴۶×۴۶ موبایل کنار نام سایت است و با زوم بررسی شد.
- جلوه‌های ویژه ظریف قبلی ماندند (نور گرم، اخگر، پارالاکس، برق دکمه، ورود سینمایی، reduced-motion).
حفظ محتوا: ۴٬۲۴۶ کلمه (دو کلمه افزوده از زیرنویس هیرو)، ۱۵ تصویر یکتا — فقط تصویر شاخص عوض شد (هوک دست‌ها به صحنه گردهمایی) و هش ۱۴ تصویر دیگر عیناً همان است — ۲ جدول، ۱۵ لینک خارجی، ۱۱ تیتر اصلی. آزمایش پنج عرض ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴، ۱۴۴۰ بدون اسکرول افقی و خطای JS؛ شروع مطالعه، آزمون، لایت‌باکس و Escape کار می‌کنند. مرج و تعمیم منتظر تأیید حامد؛ آزمایش آیفون واقعی هنوز لازم است.

## v6 — اجرای سند تأییدشده‌ی تصویر مفهومی (EXECUTION-BLUEPRINT.md)
حامد سند اجرایی را تأیید کرد و پیاده‌سازی نمونه «تسخیر آتش» طبق همان سند انجام شد؛ فقط همین گزارش، بدون مرج و تعمیم.
- پالت نمونه‌برداری‌شده‌ی سند به‌صورت توکن مرکزی وارد شد (`--bg-deep #03060B`، `--card-navy #08111A`، طلایی عنوان `#BF781C/#E79A42/#FFF7D7`، طلایی دکمه `#AE6D1D/#D98F2B/#FFCF85`، پارشمن `#E0BA8D/#D3AB7C/#715033`، قاب `#8A6A45`، حلقه واترمارک `#916B3E`).
- هیرو: مسیر بالای عنوان، عنوان طلایی گرادیانی سمت راست روی بخش آرام تصویر، «قسمت ۲ — آتش»، زیرعنوان کوتاه واقعی گزارش؛ متا چهار قلم آیکون‌دار با برچسب طلایی و مقدار استخوانی و داده واقعی (دوره پارینه‌سنگی، انتشار ۲۶ اکتبر ۲۰۲۶، زمان مطالعه حدود ۲۳ دقیقه محاسبه‌شده، ویدیو ۳۷٫۴۵ ثانیه)؛ دو دکمه قرصی «شروع مطالعه» طلایی و «فهرست مطالب» تیره با قاب طلایی زیر متا. قلم «صدا» از ردیف متا برداشته شد چون سند چهار قلم دارد؛ همان اطلاعات واقعی در متن فصل اول هست و حذف محتوا نیست.
- باند خط زمانی پارشمنی با لبه منحنی محدب و خط طلایی، پلاک تیره «خط زمانی آتش» با شعله روی مرز، چهار ایستگاه واقعی گزارش (واندرورک ~۱٬۰۰۰٬۰۰۰، گشر بنوت یعقوب ~۷۸۰٬۰۰۰، بیچز پیت و شونینگن ~۴۰۰٬۰۰۰، قِسِم ~۳۰۰٬۰۰۰ سال پیش) از فهرست خط زمانی خود گزارش؛ اعداد نمایشی تصویر مفهومی کپی نشد.
- کارت «نکات کلیدی» سرمه‌ای-مشکی ۳۸٪ با سه نکته واقعی از بخش اجماع و تیک طلایی؛ کارت «شواهد تاریخی» مشکی گرم ۵۶٪ با متن واقعی اجماع و اعتبار عکس سنگ چخماق سوخته گشر بنوت یعقوب و تصویر واقعی همان سنگ و لینک «مشاهده جزئیات» به فصل شواهد (#keepers).
- موبایل به ترتیب تصویر مفهومی: تصویر بالا با اعتبار کوچک روی آن، عنوان وسط‌چین، متای چهارستونه، دو دکمه ۷۴٪ زیر هم، باند با ایستگاه‌های اسکرول افقی، کارت‌ها زیر هم (نکات، بعد شواهد با تصویر بالای متن).
- «نیازمند تعیین»های سند با پیشنهاد اجرایی خود سند اجرا شدند: فونت فعلی سایت، هیرو و باند تمام‌عرض و محتوا حداکثر ۱۲۸۰، فهرست دسکتاپ ستون کناری چسبان و موبایل پنل بازشونده، خط زمانی موبایل اسکرول افقی، ترتیب کارت موبایل نکات بعد شواهد، بدنه و تیتر فصل و منابع و مرتبط‌ها هم‌خانواده با زبان تصویر، بافت پارشمن با گرادیان چندلایه رنگ‌های نمونه‌برداری‌شده و آیکون SVG داخلی بدون وابستگی تازه، نقاط شکست ۷۶۰/۱۰۲۳، متا بدون جداکننده عمودی.
- حفظ محتوا: HTML گزارش در این مرحله دست نخورد؛ سنجه‌ها عین مبنای v5: ۴٬۲۴۶ کلمه، ۱۵ تصویر یکتا با همان هش‌ها، ۲ جدول، ۱۵ لینک خارجی، ۱۱ تیتر اصلی. کارت‌ها و باند از محتوای موجود صفحه در زمان اجرا ساخته می‌شوند و چیزی حذف نمی‌شود.
- آزمایش پنج عرض ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴، ۱۴۴۰: بدون اسکرول افقی و بدون خطای JS صفحه؛ شروع مطالعه به فصل اول، فهرست مطالب به فهرست، مشاهده جزئیات به فصل شواهد، آزمون با امتیاز، لایت‌باکس و Escape، نوار مطالعه در ابتدای صفحه پنهان، واترمارک ۵۴×۵۴ دایره‌ای. کنتراست‌ها محاسبه و ثبت شدند. فونت اسکرین‌شات‌ها در محیط آزمایش آفلاین جایگزین است؛ آزمایش آیفون واقعی هنوز لازم است.
- انحراف‌های صادقانه از تصویر مفهومی: صحنه هیرو دشت و غروب است نه دهانه غار (استیل واقعی قسمت)؛ تصویر شواهد عکس واقعی سنگ چخماق با پس‌زمینه خاکستری است نه سنگ برش‌خورده روی تیره؛ اعتبار تصویر شاخص روی هیرو می‌ماند؛ بدنه و فهرست کناری در تصویر مفهومی دیده نمی‌شوند و طبق پیشنهاد سند هم‌خانواده ساخته شده‌اند.

## v7 — Hamed's two fixes (2026-12-13 evening)
Hamed approved the v6 pilot («خوبه») with two fixes:
1. Watermark came out triangular. Cause: the watermark source is a wide
   560x193 banner and the circular emblem was cropped from it with
   object-fit:cover + border-radius, which distorted on his phone.
   Fix: dedicated circular emblem file `images/logo-emblem.png`
   (cropped 1:1 from the banner's emblem, transparent corners), swapped
   in by JS for every watermark instance with the original as fallback,
   shown at true aspect with no stretch or clip.
2. Sections side by side like homepage cards. Category card row under
   the key-points/evidence cards: همه بخش‌ها / توضیحات ریلز (episode,
   scenes) / توضیحات دوره (timeline, how, keepers, world, consensus) /
   تصاویر (archive) / سایت‌ها و منابع (sources) / آزمون (quiz).
   Selecting a category shows only that part; «همه بخش‌ها» and the
   reset link bring everything back. Deep links #cat-reel, #cat-era,
   #cat-images, #cat-sources, #cat-quiz; section hashes and TOC clicks
   switch category when needed. Default: all sections, in order.
Content preservation: report HTML untouched in this stage; metrics
unchanged from v6 (4,246 words, 15 unique images, 2 tables,
15 external links, 11 main headings). Tested at 390/430/768/1024/1440:
no horizontal scroll, no JS errors, category filtering, reset, quiz
and deep link verified; watermark 46x46 mobile / 54x54 desktop.
Not merged, not published; fresh standalone preview sent to Hamed.
v7b zero-difference pass: hero scene replaced with close cave gathering
(episode still v2-s4, labelled reconstruction, images/hero-cave.svg),
dark calm right side for the gold title, evidence stone edge-faded
cut-out on dark. Remaining differences from the concept image are
listed in the PR comment; zero difference is NOT claimed.
v8 zero-difference pass 2: hero replaced with a newly generated labelled
reconstruction matching the concept composition (three early humans around
fire at cave mouth left/centre, large foreground boulders, calm dark right
third for the gold title) as images/hero-cave-fire.svg. Watermark circular
52x52 desktop / 44x44 mobile, category row and filtering verified,
390/430/768/1024/1440 no horizontal scroll, no JS errors, deep link
#cat-sources shows only sources. Content metrics unchanged (report HTML
untouched): 4,246 words, 15 unique images, 2 tables, 15 external links,
11 main headings. Remaining differences from concept are listed in the PR
comment; zero difference is NOT claimed. Not merged, not published.
v9 body fix (Hamed: top excellent, from TOC down broken): whole body
from TOC to end returned to the dark cinematic family of the concept
top — dark navy-black TOC and chapter cards, fine gold frame, gold
headings, readable Vazirmatn body text, dark tables/quiz/sources,
uncropped documentary figures with separate caption/credit. Root
cause: old-book !important layer in the report head (Noto Naskh/
Nastaliq display text, brown ink, cream cards) — neutralised with
higher-specificity overrides in report-reading.css. Parchment remains
only as the timeline-band accent; light theme is a warmer dark, never
a cream wall. Evidence caption/credit separator fixed («سال پیش —
عکس واقعی», was run together). Mobile category cards are now a full
2-column grid, nothing cut at the edge. Report HTML untouched;
metrics unchanged: 4,246 words, 15 unique images, 2 tables, 15
external links, 11 main headings. Tested 390/430/768/1024/1440: no
horizontal scroll, no JS page errors, category filtering verified
(sources shows only sources). Not merged, not published.

v10 TOC rebuild (Hamed: categories good, TOC «افتضاحه» — mobile showed
only an empty box with a «نمایش فهرست مطالب» button): TOC list is now
visible by default on mobile and desktop; the toggle only collapses on
request (small pill in the panel head, aria-expanded, chevron). Panel
rebuilt in the page family: dark navy, fine gold frame, gold title
with diamond, diamond divider, numbered gold chips for all 10 real
chapters, fine row separators, current chapter highlighted (filled
gold chip), readable Vazirmatn rows. Desktop keeps the same panel as
the sticky sidebar (toggle hidden, list forced visible). TOC clicks
jump to the chapter and switch category when needed; list no longer
auto-collapses after a click. Report HTML untouched; metrics unchanged:
4,246 words, 15 unique images, 2 tables, 15 external links, 11 main
headings. Tested 390/430/768/1024/1440: list visible by default
(10 items), collapse/expand works, TOC click to #sources lands and
marks current, no horizontal scroll, no JS page errors. Not merged,
not published.

v11 reel-explanations removal (Hamed: «هر توضیحی هم که مربوط به ریلزه
پاک کن مثل زمان ریلز یا ابعادش» + «فقط در انتهای گزارش لینک همون ریلز
قرار میگیره»): removed hero video-duration (37.45s) and sound meta
(fourth meta item is now real documentary images, 14 real photos,
derived from the report index strip); index strip reel-duration and
scene-structure items replaced with historical indices (~1M years
Wonderwerk, ~300k years Qesem hearth); section 01 rewritten as a
historical intro (reel structure/hook/title/end cards, teaser story,
English narration/ASR/music, unpublished 51s versions, missing-scene
note all out); five on-screen-text blocks and five English voice
quotes out, scenes renamed stations, reel-framing sentences
rephrased; how-it-worked table episode-sign column became
archaeological sign; archive production file list removed entirely
(published/unpublished videos, cover, subtitle cards, audio
narrations, stories, experiments, 16:9 film, dimensions/durations)
and production filenames stripped from photo credits; footer reel
sentence out. Category «توضیحات ریلز» became «داستان آتش» (five
stations); old #cat-reel deep link maps to #cat-story. The reel is
named only in the new end-of-report card «تماشای ریلز این قسمت»;
no real reel link exists in site data (only the profile), so the
card is a prepared placeholder («لینک تماشا به‌زودی افزوده می‌شود»,
REEL_LINK marker) awaiting Hamed's link — no fake link. Metrics:
4,246 -> 3,548 words (difference is only the removed reel/production
text plus short historical replacements and the end card); 15 unique
images with identical hashes, 2 tables, 15 external links unchanged;
headings 11 -> 12 and sections 10 -> 11 only from the end card.
Tested 390/430/768/1024/1440: no horizontal scroll, no JS page
errors, meta/categories/story filter verified, reel named only in
the end card. Not merged, not published.
v11b (Hamed: TOC excellent; body text looked shadowed, cream edges
too wide): text-shadow removed completely from body/TOC/chapters/
categories (old-book engraved shadow neutralised; hero untouched);
cream side edges narrowed and centre widened — main column
1280->1400 (desktop grid 1340->1460, TOC 272->288), side padding
28->18 desktop and 16->10 mobile, band/cards likewise, reading
measure 72ch->78ch. No horizontal scroll at five widths.

## v13 full audit (2026-12-13, Hamed: check every detail)
Defects found and fixed: sources grouped into four categories
(research 6 / institutes-museums 3 / science media 3 / images-credits)
with understandable link labels instead of raw URLs; figcaption
credit now on its own line (was run together with caption text);
caption/meta font sizes raised; missing alt text filled (brand
emblem, figure images, decorative era thumbnails); skip-link
target #main added; reading-time meta icon changed from film
strip to clock. Verified healthy: hero/meta/buttons, timeline
4 stations, key-points/evidence cards, category filters with
counts (story/era/images 14 photos/sources/quiz), TOC 10 open
numbered, quiz score 4/4, prev/next, share, reading bar on
scroll-up, no text-shadow, no horizontal scroll or JS errors at
390/430/768/1024/1440, reel mentioned only in end card.
Remaining: reel link awaiting Hamed; real iPhone/Safari test;
some source hosts answer bots with 403/000 (PNAS, Popular
Archaeology, Smithsonian, Weizmann) — links kept, not replaced
without evidence.

## v16 card contrast audit (2026-12-13, Hamed: stat card text drowned)
Measured every card pair (dark+light themes, worst gradient stop):
stat cards were cream from the old inline layer with light text
designed for dark — number 1.50, label 1.09. Fixed: stat cards
dark navy like the strip, gold number 11.22, cream label 13.31.
Also fixed: TOC close label dark-on-dark 1.17 -> gold; consensus
tag dark-green-on-dark 2.30 -> light green; nav chevron 4.45 ->
clear. All other cards already >=7 (key points, evidence,
categories, parchment band stations 15.19/10.67, books, tables,
quiz, sources, end card button 11.63). Generic text scan at
390/430/768/1024/1440: zero low-contrast text nodes, no
horizontal scroll, no JS errors. Not merged, not published.

## paleo-ep1 — تعمیم دوم: «ابزار سنگی» (قسمت ۱ پارینه‌سنگی)
سیستم تأییدشده‌ی «تسخیر آتش» v16 با همان الگوی مقدمه (RR_CONFIG) به گزارش ابزار سنگی تعمیم یافت؛ فقط همین گزارش، روی همین شاخه و PR، بدون مرج و انتشار. رنگ موضوعی سنگ/چخماق (`rr-topic-flint`: خاکستری چخماق و استخوان گچی با لهجه‌ی اخرایی) فقط با کلاس همین گزارش به CSS مشترک افزوده شد؛ آتش و مقدمه دست‌نخورده ماندند و دوباره آزمایش شدند. یک اصلاح کنتراست عمومی هم لازم شد: فهرست مستندات آرشیو جوهر قهوه‌ای کتاب قدیمی روی کارت تیره داشت (اندازه‌گیری ۱٫۳۴) و به متن استخوانی و مجوز طلایی برگشت.
- سیستم کامل: هیروی سینمایی با عکس واقعی تنگه‌ی اولدووای و اعتبار جدا، عنوان طلایی، متای چهارقلمه‌ی واقعی (دوره، انتشار ۲۵ اکتبر ۲۰۲۶، زمان مطالعه‌ی محاسبه‌شده حدود ۳۲ دقیقه، ۱۱ عکس واقعی)، دو دکمه‌ی قرصی، باند پارشمنی با چهار ایستگاه واقعی همین گزارش (لومکوی، نیایانگا، کوکیسلی، جبل ایرهود)، کارت نکات و شواهد با عکس واقعی تبر دستی موزه‌ی بریتانیا، واترمارک دایره‌ای، دسته‌های کنار هم با شمارش (همه، داستان دو بخش و شش ایستگاه، دوره شش بخش، تصاویر هر ۱۱ تصویر، منابع ۲۰، کتاب‌ها شش، آزمون چهار پرسش)، فهرست باز شماره‌دار ۱۲ بخشی، بدنه‌ی تیره، متن بدون سایه، لبه‌ی کرم باریک و وسط پهن.
- حذف توضیحات ریلز: مدت و صدای هیرو، آمار ۵۱ ثانیه، ساختار هوک و کارت و ASR و «صحنه»ها حذف و به ایستگاه تاریخی برگشت؛ ریلز فقط در کارت پایانی نام برده می‌شود و چون لینک واقعی در داده‌ی سایت نیست، جای آماده‌ی صریح با نشان REEL_LINK ماند؛ لینک ساختگی ساخته نشد.
- ممیزی شکاف و راستی‌آزمایی: نیایانگا (~۲٫۹ میلیون سال، کهن‌ترین الدوایی و دندان‌های Paranthropus) که غایب بود افزوده شد و ادعای «الدوایی از گونا آغاز شد» اصلاح شد؛ خطای دمانیسی («با تبر دستی») اصلاح شد — ابزار دمانیسی الدوایی ساده و بدون تبر دوسویه است؛ قدمت شونینگن از قطعیت ~۳۰۰ هزار سال به بحث ~۳۰۰ یا ~۲۰۰ هزار سال (پژوهش ۲۰۲۵) برگشت و از اجماع به مورد مناقشه رفت؛ سازنده‌ی آشولی احتمالی شد و پایان آشولی بازه‌ای (~۳۰۰ تا ۱۳۰ هزار سال)؛ لوالوا با کپتورین ~۴۰۰ هزار سال و نور گقی دقیق شد؛ تراش فشاری و ریزتیغه با استیل‌بی و پیناکل‌پوینت ~۷۱ هزار سال کامل شد؛ سن کنیانتروپوس و «محتمل‌ترین سازنده» اصلاح شد؛ نام مجله‌ی «Who made the Oldowan?» از Journal of Human Evolution به Journal of Anthropological Archaeology اصلاح و منبع ویکی‌پدیای لوالوا با منابع پژوهشی جایگزین شد.
- مرجع کامل تازه: ایران و زاگرس (پارینه‌سنگی زیرین کم‌شناخته و بدون تاریخ قطعی، موستری زاگرس و نئاندرتال‌های بیستون و کرمانشاه، برادوستی یافته و ورواسی)، روش ساخت قدم‌به‌قدم و جدول شیوه‌های ۱ تا ۵، و تاریخ‌گذاری (آرگون ـ آرگون و دیرینه‌مغناطیس، لومینسانس و ESR و سری اورانیوم، رادیوکربن تا ~۵۰ هزار سال، آمینواسیدی شونینگن) با منبع برای هر ادعا.
- کتاب‌ها: سه کتاب جهان (Schick و Toth با جلد واقعی کتابخانه‌ی باز؛ دو کتاب Shea بدون جلد ساختگی و با یادداشت صریح) و سه کتاب ایران با مشخصات راستی‌آزمایی‌شده و بدون جلد ساختگی.
- سنجه قبل و بعد: ۵٬۹۹۲٬۶۱۶ بایت و ۳٬۷۵۰ کلمه و ۱۱ تصویر یکتا و ۲ جدول و ۹ لینک خارجی ← ۶٬۰۱۳٬۷۶۸ بایت و ۵٬۵۷۲ کلمه و همان ۱۱ تصویر یکتا با هش‌های یکسان و ۳ جدول و ۱۷ لینک خارجی؛ افزایش کلمه فقط مرجع کامل، کتاب‌ها، منابع تازه و اصلاحات است و حذف‌ها فقط توضیحات ریلز و ادعاهای اصلاح‌شده‌اند.
- آزمایش: پنج عرض ۳۹۰، ۴۳۰، ۷۶۸، ۱۰۲۴ و ۱۴۴۰ بدون اسکرول افقی و بدون خطای JS؛ فیلتر هر هفت دسته و شمارش گالری (۱۱ شکل) و آزمون ۴ از ۴ و منابع چهار دسته (پژوهشی ۱۳، نهادها ۵، رسانه‌ای ۲، تصاویر و اعتبارها) و کنتراست همه‌ی کارت‌ها در هر دو تم (صفر گره کم‌کنتراست پس از اصلاح فهرست آرشیو)؛ اسکرین‌شات موبایل هیرو، دسته‌ها، گالری، کتاب‌ها و کارت پایانی و دسکتاپ باند و کارت‌ها دیده شد. آتش و مقدمه با CSS تازه دوباره سالم رندر شدند (۷ دسته، ۴ ایستگاه، متای چهارقلمه، بدون خطا).
- باقی‌مانده: لینک واقعی ریلز قسمت ۱ از حامد؛ جلد دو کتاب Shea و کتاب‌های ایران با مجوز روشن پیدا نشد؛ آزمایش واقعی آیفون/سافاری؛ مرج و انتشار ممنوع تا تأیید حامد.
