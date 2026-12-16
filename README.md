<div dir="rtl">

# راه‌اندازی H-goli

## ۱) دیتابیس ابری (Supabase)
1. در supabase.com حساب و یک پروژه‌ی جدید بسازید.
2. در **SQL Editor** کل محتوای `schema.sql` را اجرا کنید.
3. در **Authentication → Users → Add user** ایمیل و رمز خودتان را بسازید (گزینه‌ی Auto Confirm روشن).
4. در SQL Editor این را با ایمیل خودتان اجرا کنید:

```sql
insert into admins select id from auth.users where email = 'you@example.com';
```

5. آدرس پروژه و کلید **publishable** (یا anon) را در `config.js` بگذارید. کلید secret را هرگز در گیت‌هاب قرار ندهید.

## ۲) انتشار در GitHub Pages
1. یک Repository بسازید و همه‌ی فایل‌ها را (خودِ فایل‌ها، نه فایل zip) آپلود کنید.
2. در **Settings → Pages** گزینه‌ی Deploy from a branch، شاخه‌ی `main` و پوشه‌ی `/ (root)` را انتخاب و ذخیره کنید.
3. چند دقیقه بعد آدرس سایت همان‌جا نمایش داده می‌شود.

## استفاده
پایین صفحه «ورود مدیر» را بزنید؛ دکمه‌های افزودن، ویرایش و حذف ظاهر می‌شوند.
لینک ویدیو به شکل `https://www.aparat.com/v/xxxxx` باشد.

</div>
