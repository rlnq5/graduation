create extension if not exists pgcrypto;

create table public.graduation_settings (
  id boolean primary key default true check (id),
  unlock_at timestamptz not null
);

insert into public.graduation_settings (id, unlock_at)
values (true, '2027-06-25 00:00:00+00')
on conflict (id) do nothing;

create table public.public_gifts (
  id uuid primary key default gen_random_uuid(),
  shape text not null check (shape in ('box', 'cylinder', 'cap', 'envelope', 'bouquet')),
  wrap_color text not null check (wrap_color in ('royal', 'lavender', 'pearl', 'midnight', 'plum')),
  ribbon_color text not null check (ribbon_color in ('gold', 'silver', 'lavender')),
  sticker text not null check (sticker in ('star', 'heart', 'scroll', 'sparkle')),
  created_at timestamptz not null default now()
);

create table public.secret_messages (
  gift_id uuid primary key references public.public_gifts(id) on delete cascade,
  sender_name text not null check (char_length(sender_name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);

create table public.graduate_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.private_gift_submissions (
  gift_id uuid primary key references public.public_gifts(id) on delete cascade,
  visitor_hash text not null unique,
  ip_hash text not null unique,
  created_at timestamptz not null default now()
);

alter table public.graduation_settings enable row level security;
alter table public.public_gifts enable row level security;
alter table public.secret_messages enable row level security;
alter table public.graduate_admins enable row level security;
alter table public.private_gift_submissions enable row level security;

create policy "Graduation date is public"
  on public.graduation_settings for select to anon, authenticated using (true);

create policy "Gift designs are public"
  on public.public_gifts for select to anon, authenticated using (true);

create or replace function public.is_graduate_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.graduate_admins
    where user_id = (select auth.uid())
  );
$$;

create or replace function public.gifts_are_unlocked()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select statement_timestamp() >= (
    select unlock_at from public.graduation_settings where id = true
  );
$$;

create policy "Only graduate can read unlocked notes"
  on public.secret_messages for select to authenticated
  using (public.is_graduate_admin() and public.gifts_are_unlocked());

revoke all on public.graduate_admins, public.private_gift_submissions from anon, authenticated;
revoke all on public.secret_messages from anon, authenticated;
grant select on public.graduation_settings, public.public_gifts to anon, authenticated;
grant select on public.secret_messages to authenticated;

create or replace function public.submit_graduation_gift(
  p_shape text,
  p_wrap_color text,
  p_ribbon_color text,
  p_sticker text,
  p_sender_name text,
  p_message text,
  p_visitor_hash text,
  p_ip_hash text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_gift_id uuid;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'not_authorized';
  end if;

  insert into public.public_gifts (shape, wrap_color, ribbon_color, sticker)
  values (p_shape, p_wrap_color, p_ribbon_color, p_sticker)
  returning id into new_gift_id;

  insert into public.secret_messages (gift_id, sender_name, message)
  values (new_gift_id, btrim(p_sender_name), btrim(p_message));

  insert into public.private_gift_submissions (gift_id, visitor_hash, ip_hash)
  values (new_gift_id, p_visitor_hash, p_ip_hash);

  return new_gift_id;
end;
$$;

revoke all on function public.submit_graduation_gift(text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.submit_graduation_gift(text, text, text, text, text, text, text, text) to service_role;
