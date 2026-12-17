# راهنمای پروژه H-goli برای هوش مصنوعی
سایت: https://golkarana-beep.github.io/h-goli — مالک: حسین گلکاران. برند دقیقاً «H-goli».
فارسی و راست‌به‌چپ. HTML/CSS/JS خالص بدون build، روی GitHub Pages؛ دیتابیس Supabase؛ ویدیوها روی آپارات.

## فایل‌ها
- index.html: ساختار، منو (#videos پیش‌فرض، #shorts، #prompts)، بنرها، dialog
- app.js: load (دریافت)، render (کارت‌ها)، view (پخش و نظر)، edit (فرم)، ورود مدیر، اسلایدشو
- style.css: رنگ‌ها در :root؛ موبایل زیر 700px
- config.js: آدرس و کلید عمومی Supabase (هرگز کلید secret)
- schema.sql (نصب اولیه) و update.sql (ویدیوی کوتاه، عکس پرامپت، تصویر خودکار)
- banner.jpg, banner2.jpg, banner3.jpg (2704×384)، banner-mobile.jpg (730×384)، logo.png

## دیتابیس
- videos(id,title,description,url,thumbnail,category,is_short,created_at)
- prompts(id,title,body,category,thumbnail,created_at)
- comments(id,video_id,name,body,created_at)، admins(user_id)
- RLS: خواندن برای همه، نوشتن فقط مدیر (is_admin)، ثبت نظر برای همه
- تریگر aparat_poster تصویر را از API آپارات می‌گیرد

## تصمیم‌ها
- کارت ویدیو: تصویر + دکمه‌ها، بدون عنوان (عنوان داخل تصویر است)
- ویدیوی کوتاه: عمودی، بدون عنوان و دسته
- لایک فقط در خود آپارات ممکن است (دکمه‌ی لینک)

## قواعد تغییر
قابلیت ناخواسته اضافه نشود؛ متن کاربر با esc() چاپ شود؛ تغییر دیتابیس در یک فایل SQL تازه بیاید و داده‌ها حذف نشوند.
