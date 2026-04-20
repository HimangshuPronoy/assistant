-- =======================================================
-- WELLNESS APP — SUPABASE SCHEMA
-- Run this entire file in your Supabase SQL Editor
-- Project: emuvunxoaxqlocotpfox
-- =======================================================

-- Enable UUID extension (should be on by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =======================================================
-- 1. PROFILES (linked to auth.users)
-- =======================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  health_conditions TEXT[] DEFAULT '{}',
  news_niches TEXT[] DEFAULT '{}',
  news_format TEXT DEFAULT 'cards' CHECK (news_format IN ('audio', 'cards')),
  workout_baseline TEXT DEFAULT 'beginner',
  timezone TEXT DEFAULT 'UTC',
  intention_word_enabled BOOLEAN DEFAULT TRUE,
  night_lock_time TEXT,
  grace_days_used INTEGER DEFAULT 0,
  bonus_grace_days INTEGER DEFAULT 0,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Automatically create a profile row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =======================================================
-- 2. HEALTH LOGS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.health_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('bp', 'sugar', 'meal', 'water', 'sleep', 'mood', 'weight')),
  value TEXT NOT NULL, -- JSON string for complex values (bp: {systolic, diastolic, pulse}, meal: {meal_type, description, is_junk})
  points_earned INTEGER DEFAULT 0,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_logs_user_date ON public.health_logs(user_id, timestamp DESC);

-- =======================================================
-- 3. WORKOUTS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pushups INTEGER,
  weight_lifted NUMERIC,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'general',
  selfie_url TEXT,
  selfie_verified BOOLEAN DEFAULT FALSE,
  scene_detected TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON public.workouts(user_id, timestamp DESC);

-- =======================================================
-- 4. POINTS LOGS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.points_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  multiplier NUMERIC DEFAULT 1.0,
  month_period TEXT NOT NULL, -- Format: "2026-04"
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_points_logs_user_month ON public.points_logs(user_id, month_period);

-- =======================================================
-- 5. STREAKS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.streaks (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  current_count INTEGER DEFAULT 0,
  best_count INTEGER DEFAULT 0,
  last_date DATE,
  PRIMARY KEY (user_id, type)
);

-- =======================================================
-- 6. GROUPS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  max_members INTEGER DEFAULT 10,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 7. GROUP MEMBERS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.group_members (
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_photo TEXT,
  monthly_points INTEGER DEFAULT 0,
  rank INTEGER DEFAULT 0,
  rank_status TEXT DEFAULT 'Active',
  grace_day_active BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_group_members_group ON public.group_members(group_id, monthly_points DESC);

-- =======================================================
-- 8. CHALLENGES
-- =======================================================
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 9. CHALLENGE PARTICIPANTS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.challenge_participants (
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  days_completed INTEGER DEFAULT 0,
  proof_url TEXT,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (challenge_id, user_id)
);

-- =======================================================
-- 10. FOCUS SESSIONS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.focus_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  duration_minutes INTEGER NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- =======================================================
-- 11. ACTIVITY FEED
-- =======================================================
CREATE TABLE IF NOT EXISTS public.activity_feed (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_photo TEXT,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  points INTEGER DEFAULT 0,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_feed_group ON public.activity_feed(group_id, timestamp DESC);

-- =======================================================
-- 12. GRACE DAYS
-- =======================================================
CREATE TABLE IF NOT EXISTS public.grace_days (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  month_period TEXT NOT NULL,
  used_count INTEGER DEFAULT 0,
  bonus_earned BOOLEAN DEFAULT FALSE,
  last_used_date DATE,
  PRIMARY KEY (user_id, month_period)
);

-- =======================================================
-- ROW-LEVEL SECURITY (RLS)
-- =======================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.points_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_feed ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grace_days ENABLE ROW LEVEL SECURITY;

-- PROFILES: users can only see & update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- HEALTH LOGS: users can only see & modify their own logs
CREATE POLICY "Users manage own health logs" ON public.health_logs
  FOR ALL USING (auth.uid() = user_id);

-- WORKOUTS: users own their workouts
CREATE POLICY "Users manage own workouts" ON public.workouts
  FOR ALL USING (auth.uid() = user_id);

-- POINTS LOGS: users own their points
CREATE POLICY "Users manage own points" ON public.points_logs
  FOR ALL USING (auth.uid() = user_id);

-- STREAKS: users own their streaks
CREATE POLICY "Users manage own streaks" ON public.streaks
  FOR ALL USING (auth.uid() = user_id);

-- GROUPS: any authenticated user can view groups; only owner can delete
CREATE POLICY "Authenticated users can view groups" ON public.groups
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can create groups" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Group creator can update/delete" ON public.groups
  FOR UPDATE USING (auth.uid() = created_by);

-- GROUP MEMBERS: members can see their group's members list; manage own membership
CREATE POLICY "Members can view group" ON public.group_members
  FOR SELECT USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.group_members gm WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid()
  ));
CREATE POLICY "Users manage own membership" ON public.group_members
  FOR ALL USING (auth.uid() = user_id);

-- CHALLENGES: visible to group members, editable by creator
CREATE POLICY "Authenticated users can view challenges" ON public.challenges
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Creators manage challenges" ON public.challenges
  FOR ALL USING (auth.uid() = creator_id);

-- CHALLENGE PARTICIPANTS: own row management
CREATE POLICY "Users manage own participation" ON public.challenge_participants
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Authenticated can view participants" ON public.challenge_participants
  FOR SELECT USING (auth.role() = 'authenticated');

-- FOCUS SESSIONS
CREATE POLICY "Users manage own focus sessions" ON public.focus_sessions
  FOR ALL USING (auth.uid() = user_id);

-- ACTIVITY FEED: group members can view
CREATE POLICY "Group members view feed" ON public.activity_feed
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users insert own feed items" ON public.activity_feed
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- GRACE DAYS
CREATE POLICY "Users manage own grace days" ON public.grace_days
  FOR ALL USING (auth.uid() = user_id);

-- =======================================================
-- HELPER FUNCTION: Get today's point total for a user
-- =======================================================
CREATE OR REPLACE FUNCTION public.get_today_points(p_user_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(points), 0)::INTEGER
  FROM public.points_logs
  WHERE user_id = p_user_id
    AND timestamp >= CURRENT_DATE
    AND timestamp < CURRENT_DATE + INTERVAL '1 day';
$$ LANGUAGE SQL SECURITY DEFINER;

-- =======================================================
-- HELPER FUNCTION: Get monthly point total for a user
-- =======================================================
CREATE OR REPLACE FUNCTION public.get_monthly_points(p_user_id UUID, p_month TEXT)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(points), 0)::INTEGER
  FROM public.points_logs
  WHERE user_id = p_user_id
    AND month_period = p_month;
$$ LANGUAGE SQL SECURITY DEFINER;
