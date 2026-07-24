# نصب نسخه جدید شبکه اخبار

1. از Supabase یک نسخه پشتیبان بگیرید.
2. فایل `002_reset_custom_social.sql` را در SQL Editor اجرا کنید. این فایل جداول اجتماعی قبلی را حذف می‌کند.
3. Phone Provider و Twilio لازم نیستند. این نسخه از Supabase Auth استفاده نمی‌کند.
4. در `.env` این متغیرها را قرار دهید:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_REPLACE_ME
SOCIAL_AUTH_SECRET=یک-رشته-تصادفی-حداقل-۳۲-کاراکتری
```

5. سرور را کاملاً متوقف و با `npm run dev` دوباره اجرا کنید.
6. با یک نام کاربری انگلیسی ۳ تا ۳۰ کاراکتر و رمز حداقل ۸ کاراکتر ثبت‌نام کنید.

رمزها با bcrypt سازگار PostgreSQL (`crypt` + Blowfish) هش می‌شوند و متن خام رمز در دیتابیس ذخیره نمی‌شود.
