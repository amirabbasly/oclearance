# راه‌اندازی شبکه بازرگانان

1. در Supabase یک پروژه بسازید و فایل `001_social_schema.sql` را در SQL Editor اجرا کنید.
2. در Authentication > Providers، Email را در صورت عدم نیاز خاموش کنید. ارسال SMS لازم نیست؛ ثبت‌نام از API سرور و با `phone_confirm: true` انجام می‌شود.
3. کلید `service_role` فقط در سرور قرار می‌گیرد و هرگز نباید با پیشوند `NEXT_PUBLIC_` تعریف شود.
4. فایل `.env.local` بسازید:

```env
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
CAPTCHA_SECRET=replace-with-a-long-random-secret
GAPGPT_API_KEY=YOUR_GAPGPT_KEY
```

5. در صورت نیاز به Realtime، جدول `trade_posts` را در Database > Publications به `supabase_realtime` اضافه کنید.
6. نصب و اجرا: `npm install` و سپس `npm run dev`.

ثبت‌نام به‌صورت شماره تلفن و رمز عبور است؛ Route سرور کاربر را با شماره تأییدشده می‌سازد، بنابراین ایمیل یا OTP ارسال نمی‌شود.
