import {NextResponse} from 'next/server';
import {rest, verifySession} from '../_lib';

export async function POST(request: Request) {
  const session = verifySession(request);
  if (!session) return NextResponse.json({error: 'ابتدا وارد شوید.'}, {status: 401});
  const {userId} = await request.json();
  if (!userId || userId === session.sub) return NextResponse.json({error: 'درخواست نامعتبر است.'}, {status: 400});

  const query = `news_follows?follower_id=eq.${session.sub}&following_id=eq.${userId}`;
  const existingResponse = await rest(`${query}&select=follower_id`);
  const existing = await existingResponse.json();
  if (existing.length) {
    const response = await rest(query, {method: 'DELETE'});
    if (!response.ok) return NextResponse.json({error: 'حذف دنبال‌کردن انجام نشد.'}, {status: response.status});
    return NextResponse.json({following: false});
  }
  const response = await rest('news_follows', {
    method: 'POST',
    body: JSON.stringify({follower_id: session.sub, following_id: userId})
  });
  if (!response.ok) return NextResponse.json({error: 'دنبال‌کردن انجام نشد.'}, {status: response.status});
  return NextResponse.json({following: true});
}
