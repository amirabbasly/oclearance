import {randomUUID} from 'crypto';
import {NextResponse} from 'next/server';
import {cfg, verifySession} from '../_lib';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
export async function POST(request: Request) {
  const session = verifySession(request);
  if (!session) return NextResponse.json({error: 'ابتدا وارد حساب خود شوید.'}, {status: 401});
  const form = await request.formData();
  const files = form.getAll('files').filter((value): value is File => value instanceof File).slice(0, 6);
  if (!files.length) return NextResponse.json({urls: []});
  const {url, key} = cfg();
  if (!url || !key) return NextResponse.json({error: 'تنظیمات Supabase کامل نیست.'}, {status: 500});
  const urls: string[] = [];
  for (const file of files) {
    if (!allowedTypes.has(file.type) || file.size > 5 * 1024 * 1024) return NextResponse.json({error: 'هر تصویر باید JPG، PNG یا WebP و حداکثر ۵ مگابایت باشد.'}, {status: 400});
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${session.sub}/${Date.now()}-${randomUUID()}.${extension}`;
    const response = await fetch(`${url}/storage/v1/object/news-media/${path}`, {method: 'POST', headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': file.type, 'x-upsert': 'false'}, body: file});
    if (!response.ok) return NextResponse.json({error: 'آپلود تصویر ناموفق بود.', details: await response.text()}, {status: 502});
    urls.push(`${url}/storage/v1/object/public/news-media/${path}`);
  }
  return NextResponse.json({urls});
}
