import {NextResponse} from 'next/server';
import {rest, verifySession} from '../_lib';

export async function GET(request: Request) {
  const session = verifySession(request);
  if (!session) return NextResponse.json({error: 'ابتدا وارد حساب خود شوید.'}, {status: 401});
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({error: 'شناسه کاربر نامعتبر است.'}, {status: 400});

  const [userResponse, postsResponse, followersResponse, followingResponse, relationResponse] = await Promise.all([
    rest(`news_users?id=eq.${encodeURIComponent(id)}&select=id,username,display_name,avatar_url,bio,created_at&limit=1`),
    rest(`news_posts?author_id=eq.${id}&select=id`),
    rest(`news_follows?following_id=eq.${id}&select=follower_id`),
    rest(`news_follows?follower_id=eq.${id}&select=following_id`),
    rest(`news_follows?follower_id=eq.${session.sub}&following_id=eq.${id}&select=follower_id`)
  ]);
  const users = await userResponse.json();
  if (!userResponse.ok || !users?.[0]) return NextResponse.json({error: 'کاربر پیدا نشد.'}, {status: 404});
  const [posts, followers, following, relation] = await Promise.all([
    postsResponse.json(), followersResponse.json(), followingResponse.json(), relationResponse.json()
  ]);
  return NextResponse.json({
    ...users[0],
    post_count: posts.length,
    follower_count: followers.length,
    following_count: following.length,
    is_following: relation.length > 0,
    is_me: session.sub === id
  });
}

export async function PATCH(request: Request) {
  const session = verifySession(request);
  if (!session) return NextResponse.json({error: 'ابتدا وارد حساب خود شوید.'}, {status: 401});
  const body = await request.json();
  const displayName = String(body.displayName || '').trim().slice(0, 60);
  const bio = String(body.bio || '').trim().slice(0, 300);
  const avatarUrl = String(body.avatarUrl || '').trim().slice(0, 1000) || null;
  if (displayName.length < 2) return NextResponse.json({error: 'نام نمایشی حداقل دو کاراکتر باشد.'}, {status: 400});
  const response = await rest(`news_users?id=eq.${session.sub}`, {
    method: 'PATCH',
    headers: {Prefer: 'return=representation'},
    body: JSON.stringify({display_name: displayName, bio, avatar_url: avatarUrl})
  });
  const data = await response.json();
  if (!response.ok) return NextResponse.json({error: 'ویرایش پروفایل انجام نشد.'}, {status: response.status});
  return NextResponse.json(data[0]);
}
