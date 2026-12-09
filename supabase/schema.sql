-- ============================================================================
-- VexinStream — Complete Supabase Schema, RLS, Triggers, RPCs & Storage
-- Safe to re-run on existing projects (drops legacy function signatures first).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (XP, Leveling, Cosmetics, Custom Owner Styling, Dev Flag)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Viewer',
  avatar_url text,
  xp bigint not null default 0 check (xp >= 0),
  episodes_watched integer not null default 0 check (episodes_watched >= 0),
  is_public boolean not null default true,
  is_dev boolean not null default false,
  equipped_title text not null default 'newcomer',
  equipped_name_color text not null default 'default',
  equipped_name_effect text not null default 'none',
  equipped_avatar_frame text not null default 'none',
  equipped_banner text not null default 'sunset-drift',
  custom_title text,
  custom_name_color text,
  custom_banner_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade older schema columns in-place if profiles already existed
alter table public.profiles add column if not exists display_name text not null default 'Viewer';
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists xp bigint not null default 0;
alter table public.profiles add column if not exists episodes_watched integer not null default 0;
alter table public.profiles add column if not exists is_public boolean not null default true;
alter table public.profiles add column if not exists is_dev boolean not null default false;
alter table public.profiles add column if not exists equipped_title text not null default 'newcomer';
alter table public.profiles add column if not exists equipped_name_color text not null default 'default';
alter table public.profiles add column if not exists equipped_name_effect text not null default 'none';
alter table public.profiles add column if not exists equipped_avatar_frame text not null default 'none';
alter table public.profiles add column if not exists equipped_banner text not null default 'sunset-drift';
alter table public.profiles add column if not exists custom_title text;
alter table public.profiles add column if not exists custom_name_color text;
alter table public.profiles add column if not exists custom_banner_url text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_profiles_public_xp
  on public.profiles (is_public, xp desc);

-- ----------------------------------------------------------------------------
-- 2. WATCH XP AUDIT LOG (Prevents duplicate XP farming per anime/episode)
-- ----------------------------------------------------------------------------
create table if not exists public.watch_xp_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_id integer not null,
  episode integer not null,
  xp_awarded integer not null default 50,
  created_at timestamptz not null default now(),
  unique (user_id, media_id, episode)
);

create index if not exists idx_watch_xp_logs_user
  on public.watch_xp_logs (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 3. HELPER FUNCTION & TRIGGERS
-- ----------------------------------------------------------------------------
drop function if exists public.level_from_xp(integer);
drop function if exists public.level_from_xp(numeric);
drop function if exists public.level_from_xp(bigint);

create or replace function public.level_from_xp(p_xp bigint)
returns integer
language sql
immutable
as $$
  select greatest(1, floor(sqrt(greatest(0, coalesce(p_xp, 0))::numeric / 100.0))::integer + 1);
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Defense-in-depth trigger preventing regular clients from mutating privileged
-- columns; SECURITY DEFINER RPCs execute as function owner and bypass this.
create or replace function public.guard_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.is_dev is distinct from old.is_dev then
      raise exception 'is_dev cannot be modified from client';
    end if;
    if coalesce(old.is_dev, false) = false then
      new.xp := old.xp;
      new.episodes_watched := old.episodes_watched;
      new.custom_title := old.custom_title;
      new.custom_name_color := old.custom_name_color;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privileged_columns on public.profiles;
create trigger trg_guard_profile_privileged_columns
  before update on public.profiles
  for each row execute function public.guard_profile_privileged_columns();

-- Auto-create profile row on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := nullif(trim(coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'Viewer'), '@', 1)
  )), '');

  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(v_name, 'Viewer'), 28),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any existing auth.users missing a profile row
insert into public.profiles (id, display_name, avatar_url)
select
  u.id,
  left(coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), split_part(coalesce(u.email, 'Viewer'), '@', 1), 'Viewer'), 28),
  u.raw_user_meta_data ->> 'avatar_url'
from auth.users u
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) & COLUMN-LEVEL PRIVILEGES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.watch_xp_logs enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert on public.profiles to authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar_url, custom_banner_url, is_public, updated_at)
  on public.profiles to authenticated;

grant select on public.watch_xp_logs to authenticated;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (is_public = true or auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can read own watch XP logs" on public.watch_xp_logs;
create policy "Users can read own watch XP logs"
  on public.watch_xp_logs for select
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. RPC: EQUIP COSMETICS (Level-gated, matches catalog.json)
-- ----------------------------------------------------------------------------
drop function if exists public.equip_cosmetic(text, text);

create or replace function public.equip_cosmetic(
  p_category text,
  p_value text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_lvl integer;
  v_req integer := 1;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if not found then
    raise exception 'Profile not found';
  end if;

  v_lvl := public.level_from_xp(v_profile.xp);

  if p_category = 'title' then
    v_req := case p_value
      when 'newcomer' then 1
      when 'sub-enjoyer' then 2
      when 'binge-watcher' then 4
      when 'night-owl' then 6
      when 'sakuga-hunter' then 9
      when 'vexin-vanguard' then 12
      when 'anime-archivist' then 16
      when 'venix-elite' then 20
      else null
    end;
    if v_req is null then raise exception 'Invalid title: %', p_value; end if;
    if v_lvl < v_req then raise exception 'Requires Level %', v_req; end if;
    update public.profiles set equipped_title = p_value where id = v_uid returning * into v_profile;

  elsif p_category = 'name_color' then
    v_req := case p_value
      when 'default' then 1
      when 'cyber-cyan' then 2
      when 'sakura-pink' then 3
      when 'emerald-mint' then 5
      when 'royal-gold' then 7
      when 'sunset-gradient' then 10
      when 'nebula-gradient' then 13
      when 'prismatic-rgb' then 18
      else null
    end;
    if v_req is null then raise exception 'Invalid name color: %', p_value; end if;
    if v_lvl < v_req then raise exception 'Requires Level %', v_req; end if;
    update public.profiles set equipped_name_color = p_value where id = v_uid returning * into v_profile;

  elsif p_category = 'name_effect' then
    v_req := case p_value
      when 'none' then 1
      when 'soft-glow' then 6
      when 'neon-pulse' then 11
      when 'shimmer-sweep' then 15
      when 'chromatic-wave' then 20
      else null
    end;
    if v_req is null then raise exception 'Invalid name effect: %', p_value; end if;
    if v_lvl < v_req then raise exception 'Requires Level %', v_req; end if;
    update public.profiles set equipped_name_effect = p_value where id = v_uid returning * into v_profile;

  elsif p_category = 'avatar_frame' then
    v_req := case p_value
      when 'none' then 1
      when 'accent-ring' then 3
      when 'gold-crest' then 8
      when 'cyber-pulse' then 14
      when 'legendary-aura' then 20
      else null
    end;
    if v_req is null then raise exception 'Invalid avatar frame: %', p_value; end if;
    if v_lvl < v_req then raise exception 'Requires Level %', v_req; end if;
    update public.profiles set equipped_avatar_frame = p_value where id = v_uid returning * into v_profile;

  elsif p_category = 'banner' then
    if p_value = 'custom' then
      if v_lvl < 50 and not coalesce(v_profile.is_dev, false) then
        raise exception 'Requires Level 50';
      end if;
      if coalesce(v_profile.custom_banner_url, '') = '' then
        raise exception 'Upload a custom banner first';
      end if;
      update public.profiles set equipped_banner = 'custom' where id = v_uid returning * into v_profile;
    else
      v_req := case p_value
        when 'sunset-drift' then 1
        when 'sakura-night' then 4
        when 'neon-city' then 8
        when 'aurora-sky' then 12
        when 'starlight-void' then 17
        else null
      end;
      if v_req is null then raise exception 'Invalid banner: %', p_value; end if;
      if v_lvl < v_req then raise exception 'Requires Level %', v_req; end if;
      update public.profiles set equipped_banner = p_value where id = v_uid returning * into v_profile;
    end if;

  else
    raise exception 'Unknown cosmetic category: %', p_category;
  end if;

  return v_profile;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. RPC: AWARD WATCH XP (+50 XP per unique episode, 90s cooldown, 1,500/day)
-- ----------------------------------------------------------------------------
drop function if exists public.award_watch_xp(integer, integer);
drop function if exists public.award_watch_xp(integer, integer, integer);

create or replace function public.award_watch_xp(
  p_media_id integer,
  p_episode integer,
  p_xp integer default 50
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_last_awarded timestamptz;
  v_utc_day_start timestamptz;
  v_daily_xp bigint := 0;
  v_gain integer := 50;
  v_inserted integer := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_media_id is null or p_media_id <= 0 or p_episode is null or p_episode <= 0 then
    raise exception 'Invalid media_id or episode';
  end if;

  -- Serialize concurrent XP claims for this user
  perform pg_advisory_xact_lock(hashtext('award_watch_xp:' || v_uid::text));

  select * into v_profile from public.profiles where id = v_uid;
  if not found then
    raise exception 'Profile not found';
  end if;

  -- Already claimed for this exact anime + episode
  if exists (
    select 1
      from public.watch_xp_logs
     where user_id = v_uid
       and media_id = p_media_id
       and episode = p_episode
  ) then
    return v_profile;
  end if;

  -- Enforce 90-second cooldown between XP awards
  select max(created_at) into v_last_awarded
    from public.watch_xp_logs
   where user_id = v_uid;

  if v_last_awarded is not null and v_last_awarded > now() - interval '90 seconds' then
    return v_profile;
  end if;

  -- Enforce 1,500 XP per UTC day cap (30 episodes/day)
  v_utc_day_start := date_trunc('day', now() at time zone 'utc') at time zone 'utc';

  select coalesce(sum(xp_awarded), 0) into v_daily_xp
    from public.watch_xp_logs
   where user_id = v_uid
     and created_at >= v_utc_day_start;

  if v_daily_xp >= 1500 then
    return v_profile;
  end if;

  v_gain := least(50, greatest(1, coalesce(p_xp, 50)), (1500 - v_daily_xp)::integer);

  insert into public.watch_xp_logs (user_id, media_id, episode, xp_awarded)
  values (v_uid, p_media_id, p_episode, v_gain)
  on conflict (user_id, media_id, episode) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.profiles
       set xp = xp + v_gain,
           episodes_watched = episodes_watched + 1
     where id = v_uid
     returning * into v_profile;
  end if;

  return v_profile;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. RPC: OWNER DEV PANEL (Strictly checks profiles.is_dev = true)
-- ----------------------------------------------------------------------------
drop function if exists public.dev_update_profile(integer, integer, text, text);
drop function if exists public.dev_update_profile(bigint, integer, text, text);

create or replace function public.dev_update_profile(
  p_xp bigint,
  p_episodes_watched integer,
  p_custom_title text default null,
  p_custom_name_color text default null
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_dev boolean := false;
  v_profile public.profiles;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select coalesce(is_dev, false) into v_is_dev
    from public.profiles
   where id = v_uid;

  if not v_is_dev then
    raise exception 'Unauthorized: developer privileges required';
  end if;

  update public.profiles
     set xp = greatest(0, coalesce(p_xp, 0)),
         episodes_watched = greatest(0, coalesce(p_episodes_watched, 0)),
         custom_title = nullif(left(trim(coalesce(p_custom_title, '')), 32), ''),
         custom_name_color = nullif(left(trim(coalesce(p_custom_name_color, '')), 64), '')
   where id = v_uid
   returning * into v_profile;

  return v_profile;
end;
$$;

grant execute on function public.level_from_xp(bigint) to anon, authenticated;
grant execute on function public.equip_cosmetic(text, text) to authenticated;
grant execute on function public.award_watch_xp(integer, integer, integer) to authenticated;
grant execute on function public.dev_update_profile(bigint, integer, text, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 8. STORAGE BUCKETS FOR CUSTOM PROFILE BANNERS (4 MB, Level 50+, 2/24h)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'banners',
  'banners',
  true,
  4194304,
  array['image/webp', 'image/gif', 'image/png', 'image/jpeg', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 4194304,
      allowed_mime_types = array['image/webp', 'image/gif', 'image/png', 'image/jpeg', 'video/mp4', 'video/webm'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-banners',
  'profile-banners',
  true,
  4194304,
  array['image/webp', 'image/gif', 'image/png', 'image/jpeg', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 4194304,
      allowed_mime_types = array['image/webp', 'image/gif', 'image/png', 'video/mp4', 'video/webm'];

-- Remove broad bucket-wide SELECT listing policies (public URLs still resolve directly)
drop policy if exists "Public banner images are readable" on storage.objects;
drop policy if exists "Banners are publicly viewable" on storage.objects;

drop policy if exists "Users can upload own banner" on storage.objects;
create policy "Users can upload own banner"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('banners', 'profile-banners')
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      select 1
        from public.profiles p
       where p.id = auth.uid()
         and (coalesce(p.is_dev, false) = true or public.level_from_xp(p.xp) >= 50)
    )
    and (
      select count(*)
        from storage.objects o
       where o.bucket_id in ('banners', 'profile-banners')
         and o.owner = auth.uid()
         and o.created_at >= now() - interval '24 hours'
    ) < 2
  );

drop policy if exists "Users can update own banner" on storage.objects;
create policy "Users can update own banner"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('banners', 'profile-banners')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own banner" on storage.objects;
create policy "Users can delete own banner"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('banners', 'profile-banners')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Refresh PostgREST schema cache so RPCs are immediately callable
notify pgrst, 'reload schema';