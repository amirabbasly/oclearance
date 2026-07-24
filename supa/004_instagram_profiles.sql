-- Adds Instagram-style follow relationships. Safe: existing data is preserved.
create table if not exists public.news_follows (
  follower_id uuid not null references public.news_users(id) on delete cascade,
  following_id uuid not null references public.news_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists news_follows_following_idx on public.news_follows(following_id);
alter table public.news_follows enable row level security;
revoke all on public.news_follows from anon, authenticated;
grant all on public.news_follows to service_role;

grant update(display_name, avatar_url, bio) on public.news_users to service_role;
notify pgrst, 'reload schema';
