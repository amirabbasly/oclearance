import {createHmac, timingSafeEqual} from 'crypto';
import {NextResponse} from 'next/server';
import {cfg, serviceHeaders} from '../_lib';

function verifyCaptcha(token: string, answer: string) {
  try {
    const decoded = Buffer.from(token, 'base64url').toString();
    const [a, b, expires, signature] = decoded.split(':');
    const payload = `${a}:${b}:${expires}`;
    const expected = createHmac('sha256', process.env.CAPTCHA_SECRET || 'dev-only-change-me').update(payload).digest('hex');
    const left = Buffer.from(signature);
    const right = Buffer.from(expected);
    return Number(expires) > Date.now() && Number(answer) === Number(a) + Number(b) && left.length === right.length && timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const {url, key} = cfg();
    if (!url || !key) return NextResponse.json({error: 'تنظیمات Supabase کامل نیست.'}, {status: 500});
    if (!verifyCaptcha(body.captchaToken, body.captchaAnswer)) return NextResponse.json({error: 'پاسخ کپچا صحیح نیست.'}, {status: 400});
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json({error: 'نام کاربری باید ۳ تا ۳۰ کاراکتر و فقط شامل حروف انگلیسی، عدد و _ باشد.'}, {status: 400});
    }
    if (password.length < 8) {
      return NextResponse.json({error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.'}, {status: 400});
    }

    let response = await fetch(`${url}/rest/v1/rpc/news_register`, {
      method: 'POST',
      headers: serviceHeaders(),
      body: JSON.stringify({p_username: username, p_password: password})
    });
    let data = await response.json();

    // Compatibility with the previous three-argument SQL function.
    if (!response.ok && (data?.code === 'PGRST202' || String(data?.message || '').includes('schema cache'))) {
      response = await fetch(`${url}/rest/v1/rpc/news_register`, {
        method: 'POST',
        headers: serviceHeaders(),
        body: JSON.stringify({
          p_username: username,
          p_password: password,
          p_display_name: String(body.displayName || username).trim()
        })
      });
      data = await response.json();
    }

    if (!response.ok) {
      const message = String(data.message || '');
      const error = message.includes('username_exists')
        ? 'این نام کاربری قبلاً انتخاب شده است.'
        : message.includes('weak_password')
          ? 'رمز عبور باید حداقل ۸ کاراکتر باشد.'
          : message.includes('invalid_username')
            ? 'نام کاربری باید ۳ تا ۳۰ کاراکتر و فقط شامل حروف انگلیسی، عدد و _ باشد.'
            : data?.code === 'PGRST202'
              ? 'تابع ثبت‌نام در دیتابیس نصب نشده است. فایل SQL جدید را در Supabase اجرا کنید.'
              : `خطای دیتابیس در ساخت حساب: ${message || data?.code || 'Unknown error'}`;
      return NextResponse.json({error}, {status: response.status >= 500 ? 500 : 400});
    }
    return NextResponse.json({success: true, user: data}, {status: 201});
  } catch {
    return NextResponse.json({error: 'ثبت‌نام انجام نشد.'}, {status: 500});
  }
}
