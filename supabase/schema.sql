-- ==========================================================================
-- VexinStream v8.0 — Supabase Database Schema, RLS Policies & RPCs
-- Created by VenixRyzen
-- ==========================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Viewer',
  avatar_url text,
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level integer NOT NULL DEFAULT 1 CHECK (level >= 1),
  episodes_watched integer NOT NULL DEFAULT 0 CHECK (episodes_watched >= 0),
  is_public boolean NOT NULL DEFAULT true,
  is_dev boolean NOT NULL DEFAULT false,
  custom_title text,
  custom_name_color text,
  equipped_title text NOT NULL DEFAULT 'newcomer',
  equipped_name_color text NOT NULL DEFAULT 'default',
  equipped_name_effect text NOT NULL DEFAULT 'none',
  equipped_avatar_frame text NOT NULL DEFAULT 'none',
  equipped_banner text NOT NULL DEFAULT 'sunset-drift',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Safe column upgrades if profiles table already existed from an earlier version
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS display_name text NOT NULL DEFAULT 'Viewer',
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS xp integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS level integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS episodes_watched integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_dev boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS custom_title text,
  ADD COLUMN IF NOT EXISTS custom_name_color text,
  ADD COLUMN IF NOT EXISTS equipped_title text NOT NULL DEFAULT 'newcomer',
  ADD COLUMN IF NOT EXISTS equipped_name_color text NOT NULL DEFAULT 'default',
  ADD COLUMN IF NOT EXISTS equipped_name_effect text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS equipped_avatar_frame text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS equipped_banner text NOT NULL DEFAULT 'sunset-drift',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS public.watch_xp_log (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  anime_id integer NOT NULL,
  episode_num integer NOT NULL,
  xp_awarded integer NOT NULL DEFAULT 50,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, anime_id, episode_num)
);

CREATE TABLE IF NOT EXISTS public.cosmetics (
  category text NOT NULL,
  id text NOT NULL,
  label text NOT NULL,
  required_level integer NOT NULL DEFAULT 1,
  PRIMARY KEY (category, id)
);

INSERT INTO public.cosmetics (category, id, label, required_level) VALUES
  ('title', 'newcomer', 'Newcomer', 1),
  ('title', 'sub-enjoyer', 'Sub Enjoyer', 2),
  ('title', 'binge-watcher', 'Binge Watcher', 4),
  ('title', 'night-owl', 'Night Owl', 6),
  ('title', 'sakuga-hunter', 'Sakuga Hunter', 9),
  ('title', 'vexin-vanguard', 'Vexin Vanguard', 12),
  ('title', 'anime-archivist', 'Anime Archivist', 16),
  ('title', 'venix-elite', 'Venix Elite', 20),

  ('name_color', 'default', 'Default', 1),
  ('name_color', 'cyber-cyan', 'Cyber Cyan', 2),
  ('name_color', 'sakura-pink', 'Sakura Pink', 3),
  ('name_color', 'emerald-mint', 'Emerald Mint', 5),
  ('name_color', 'royal-gold', 'Royal Gold', 7),
  ('name_color', 'sunset-gradient', 'Sunset Gradient', 10),
  ('name_color', 'nebula-gradient', 'Nebula Gradient', 13),
  ('name_color', 'prismatic-rgb', 'Prismatic RGB', 18),

  ('name_effect', 'none', 'None', 1),
  ('name_effect', 'soft-glow', 'Soft Glow', 6),
  ('name_effect', 'neon-pulse', 'Neon Pulse', 11),
  ('name_effect', 'shimmer-sweep', 'Shimmer Sweep', 15),
  ('name_effect', 'chromatic-wave', 'Chromatic Wave', 20),

  ('avatar_frame', 'none', 'None', 1),
  ('avatar_frame', 'accent-ring', 'Accent Ring', 3),
  ('avatar_frame', 'gold-crest', 'Gold Crest', 8),
  ('avatar_frame', 'cyber-pulse', 'Cyber Pulse', 14),
  ('avatar_frame', 'legendary-aura', 'Legendary Aura', 20),

  ('banner', 'sunset-drift', 'Sunset Drift', 1),
  ('banner', 'sakura-night', 'Sakura Night', 4),
  ('banner', 'neon-city', 'Neon City', 8),
  ('banner', 'aurora-sky', 'Aurora Sky', 12),
  ('banner', 'starlight-void', 'Starlight Void', 17)
ON CONFLICT (category, id) DO UPDATE
SET label = EXCLUDED.label, required_level = EXCLUDED.required_level;

-- Row-Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_xp_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cosmetics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_public_or_self" ON public.profiles;
CREATE POLICY "profiles_select_public_or_self" ON public.profiles
  FOR SELECT USING (is_public = true OR auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "watch_xp_log_select_self" ON public.watch_xp_log;
CREATE POLICY "watch_xp_log_select_self" ON public.watch_xp_log
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "cosmetics_select_all" ON public.cosmetics;
CREATE POLICY "cosmetics_select_all" ON public.cosmetics
  FOR SELECT USING (true);

-- Column-level security: users cannot directly tamper with xp, level, or is_dev
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT SELECT, INSERT ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO anon;
GRANT UPDATE (display_name, avatar_url, is_public, updated_at) ON public.profiles TO authenticated;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
BEGIN
  v_name := COALESCE(
    NULLIF(btrim(new.raw_user_meta_data->>'display_name'), ''),
    NULLIF(btrim(new.raw_user_meta_data->>'full_name'), ''),
    NULLIF(btrim(new.raw_user_meta_data->>'name'), ''),
    split_part(COALESCE(new.email, 'Viewer'), '@', 1)
  );
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    new.id,
    left(v_name, 28),
    COALESCE(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Award XP RPC (+50 XP per unique anime_id + episode_num)
CREATE OR REPLACE FUNCTION public.award_watch_xp(p_anime_id integer, p_episode_num integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_inserted integer := 0;
  v_xp integer;
  v_level integer;
  v_eps integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.watch_xp_log (user_id, anime_id, episode_num, xp_awarded)
  VALUES (v_uid, p_anime_id, GREATEST(1, p_episode_num), 50)
  ON CONFLICT (user_id, anime_id, episode_num) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted > 0 THEN
    UPDATE public.profiles
    SET
      xp = xp + 50,
      level = floor(sqrt((xp + 50)::numeric / 100))::integer + 1,
      episodes_watched = episodes_watched + 1,
      updated_at = now()
    WHERE id = v_uid
    RETURNING xp, level, episodes_watched INTO v_xp, v_level, v_eps;

    RETURN jsonb_build_object(
      'awarded', true,
      'xp_gained', 50,
      'xp', v_xp,
      'level', v_level,
      'episodes_watched', v_eps
    );
  ELSE
    SELECT xp, level, episodes_watched INTO v_xp, v_level, v_eps
    FROM public.profiles WHERE id = v_uid;

    RETURN jsonb_build_object(
      'awarded', false,
      'xp_gained', 0,
      'xp', COALESCE(v_xp, 0),
      'level', COALESCE(v_level, 1),
      'episodes_watched', COALESCE(v_eps, 0)
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.award_watch_xp(integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.award_watch_xp(integer, integer) TO authenticated;

-- Equip Cosmetic RPC (enforces level requirement)
CREATE OR REPLACE FUNCTION public.equip_cosmetic(p_category text, p_value text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_req_level integer;
  v_user_xp integer;
  v_user_level integer;
  v_row public.profiles;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT required_level INTO v_req_level
  FROM public.cosmetics
  WHERE category = p_category AND id = p_value;

  IF v_req_level IS NULL THEN
    RAISE EXCEPTION 'Invalid cosmetic item';
  END IF;

  SELECT xp INTO v_user_xp FROM public.profiles WHERE id = v_uid;
  v_user_level := floor(sqrt(GREATEST(0, COALESCE(v_user_xp, 0))::numeric / 100))::integer + 1;

  IF v_user_level < v_req_level THEN
    RAISE EXCEPTION 'Requires Level %', v_req_level;
  END IF;

  IF p_category = 'title' THEN
    UPDATE public.profiles SET equipped_title = p_value, updated_at = now() WHERE id = v_uid RETURNING * INTO v_row;
  ELSIF p_category = 'name_color' THEN
    UPDATE public.profiles SET equipped_name_color = p_value, updated_at = now() WHERE id = v_uid RETURNING * INTO v_row;
  ELSIF p_category = 'name_effect' THEN
    UPDATE public.profiles SET equipped_name_effect = p_value, updated_at = now() WHERE id = v_uid RETURNING * INTO v_row;
  ELSIF p_category = 'avatar_frame' THEN
    UPDATE public.profiles SET equipped_avatar_frame = p_value, updated_at = now() WHERE id = v_uid RETURNING * INTO v_row;
  ELSIF p_category = 'banner' THEN
    UPDATE public.profiles SET equipped_banner = p_value, updated_at = now() WHERE id = v_uid RETURNING * INTO v_row;
  ELSE
    RAISE EXCEPTION 'Unsupported cosmetic category';
  END IF;

  RETURN to_jsonb(v_row);
END;
$$;

REVOKE ALL ON FUNCTION public.equip_cosmetic(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.equip_cosmetic(text, text) TO authenticated;

-- Owner / Dev Panel RPC (locked to is_dev = true)
CREATE OR REPLACE FUNCTION public.dev_update_profile(
  p_xp integer,
  p_episodes_watched integer DEFAULT NULL,
  p_custom_title text DEFAULT NULL,
  p_custom_name_color text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_dev boolean;
  v_xp integer := GREATEST(0, LEAST(COALESCE(p_xp, 0), 10000000));
  v_level integer := floor(sqrt(v_xp::numeric / 100))::integer + 1;
  v_title text := NULLIF(left(btrim(COALESCE(p_custom_title, '')), 32), '');
  v_color text := NULLIF(left(btrim(COALESCE(p_custom_name_color, '')), 80), '');
  v_row public.profiles;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT is_dev INTO v_is_dev FROM public.profiles WHERE id = v_uid;
  IF COALESCE(v_is_dev, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Unauthorized: Owner/Dev access only';
  END IF;

  IF v_color IS NOT NULL
     AND v_color !~* '^#[0-9a-f]{6}$'
     AND v_color !~* '^linear-gradient\(90deg,\s*#[0-9a-f]{6},\s*#[0-9a-f]{6}\)$' THEN
    RAISE EXCEPTION 'Invalid custom color format';
  END IF;

  UPDATE public.profiles
  SET
    xp = v_xp,
    level = v_level,
    episodes_watched = COALESCE(GREATEST(0, p_episodes_watched), episodes_watched),
    custom_title = v_title,
    custom_name_color = v_color,
    updated_at = now()
  WHERE id = v_uid
  RETURNING * INTO v_row;

  RETURN to_jsonb(v_row);
END;
$$;

REVOKE ALL ON FUNCTION public.dev_update_profile(integer, integer, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dev_update_profile(integer, integer, text, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
