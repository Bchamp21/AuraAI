-- ============================================================
-- AuraAI — Supabase Schema
-- Run this in your Supabase SQL editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id                        UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                     TEXT,
  stripe_customer_id        TEXT,
  subscription_status       TEXT NOT NULL DEFAULT 'free',  -- 'free' | 'active' | 'canceled'
  subscription_tier         TEXT NOT NULL DEFAULT 'free',  -- 'free' | 'pro'
  messages_used_this_month  INT  NOT NULL DEFAULT 0,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Conversations
CREATE TABLE IF NOT EXISTS public.conversations (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL DEFAULT 'New Chat',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_conversations_user_id  ON public.conversations (user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated  ON public.conversations (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation  ON public.messages (conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created       ON public.messages (created_at);

-- ── Row-Level Security ─────────────────────────────────────────
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages      ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own
CREATE POLICY "profiles: own read"   ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles: own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles: own update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Conversations: users can only see/edit their own
CREATE POLICY "conversations: own read"   ON public.conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "conversations: own insert" ON public.conversations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "conversations: own update" ON public.conversations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "conversations: own delete" ON public.conversations FOR DELETE USING (auth.uid() = user_id);

-- Messages: accessible only through conversations the user owns
CREATE POLICY "messages: own read" ON public.messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id AND c.user_id = auth.uid()
  ));
CREATE POLICY "messages: own insert" ON public.messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id AND c.user_id = auth.uid()
  ));
CREATE POLICY "messages: own delete" ON public.messages FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id AND c.user_id = auth.uid()
  ));

-- ── Trigger: auto-create profile on sign-up ───────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── Function: increment message count ─────────────────────────
CREATE OR REPLACE FUNCTION public.increment_message_count(user_id_input UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.profiles
  SET messages_used_this_month = messages_used_this_month + 1
  WHERE id = user_id_input;
END;
$$;

-- ── Scheduled reset (run monthly via pg_cron or Supabase cron) ──
-- Add this in Supabase Dashboard → Database → Extensions (enable pg_cron)
-- Then in SQL editor:
-- SELECT cron.schedule(
--   'reset-monthly-message-count',
--   '0 0 1 * *',
--   'UPDATE public.profiles SET messages_used_this_month = 0'
-- );
