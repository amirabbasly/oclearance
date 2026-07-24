-- Safe auth-function repair: this does not delete users, posts, comments, likes or saves.
create extension if not exists pgcrypto;

drop function if exists public.news_register(text,text,text);
drop function if exists public.news_register(text,text);
drop function if exists public.news_login(text,text);

create function public.news_register(p_username text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  normalized_username text := lower(trim(p_username));
  new_user public.news_users;
begin
  if normalized_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception 'invalid_username';
  end if;
  if char_length(p_password) < 8 then
    raise exception 'weak_password';
  end if;

  insert into public.news_users(username, password_hash, display_name)
  values (normalized_username, extensions.crypt(p_password, extensions.gen_salt('bf', 11)), normalized_username)
  returning * into new_user;

  return jsonb_build_object(
    'id', new_user.id,
    'username', new_user.username,
    'display_name', new_user.display_name,
    'avatar_url', new_user.avatar_url,
    'bio', new_user.bio
  );
exception
  when unique_violation then raise exception 'username_exists';
end;
$$;

create function public.news_login(p_username text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  found_user public.news_users;
begin
  select *
  into found_user
  from public.news_users
  where username = lower(trim(p_username))
    and password_hash = extensions.crypt(p_password, password_hash);

  if found_user.id is null then
    raise exception 'invalid_credentials';
  end if;

  return jsonb_build_object(
    'id', found_user.id,
    'username', found_user.username,
    'display_name', found_user.display_name,
    'avatar_url', found_user.avatar_url,
    'bio', found_user.bio
  );
end;
$$;

revoke all on function public.news_register(text,text), public.news_login(text,text)
from public, anon, authenticated;
grant execute on function public.news_register(text,text), public.news_login(text,text)
to service_role;

notify pgrst, 'reload schema';
  