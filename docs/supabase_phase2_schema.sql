-- ========================================================
-- TalentOS Phase 2 – Supabase Schema
-- Chạy trong Supabase SQL Editor
-- ========================================================

-- 1. BẢNG PROFILES (mở rộng auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'candidate' CHECK (role IN ('candidate', 'company', 'admin')),
  company_name TEXT,
  phone TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles: xem của mình" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Profiles: sửa của mình" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger tự tạo profile khi user đăng ký
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'candidate')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. BẢNG CVs
CREATE TABLE IF NOT EXISTS public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'CV chưa đặt tên',
  -- Thông tin cá nhân
  full_name TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  linkedin TEXT,
  website TEXT,
  -- Nội dung CV (JSON)
  summary TEXT,
  experiences JSONB DEFAULT '[]'::jsonb,  -- [{company, role, from, to, desc}]
  educations JSONB DEFAULT '[]'::jsonb,   -- [{school, major, from, to, gpa}]
  skills TEXT[] DEFAULT '{}',
  certificates JSONB DEFAULT '[]'::jsonb, -- [{name, issuer, year}]
  -- Meta
  template TEXT DEFAULT 'modern',
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "CVs: xem của mình" ON public.cvs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "CVs: thêm của mình" ON public.cvs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "CVs: sửa của mình" ON public.cvs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "CVs: xóa của mình" ON public.cvs FOR DELETE USING (auth.uid() = user_id);


-- 3. BẢNG AI_LOGS
CREATE TABLE IF NOT EXISTS public.ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('cv_match', 'interview', 'jd_generator', 'assessment')),
  -- CV Matching
  cv_title TEXT,
  match_score INTEGER,
  -- Kết quả
  input JSONB,
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "AI Logs: xem của mình" ON public.ai_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "AI Logs: thêm của mình" ON public.ai_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Index để query nhanh theo user + ngày
CREATE INDEX IF NOT EXISTS idx_ai_logs_user_date ON public.ai_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_logs_type ON public.ai_logs(type);


-- 4. BẢNG SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  -- Giới hạn theo plan
  daily_cv_match_limit INTEGER DEFAULT 2,
  -- Thanh toán (để sau)
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Subscriptions: xem của mình" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);

-- Trigger tự tạo subscription free khi đăng ký
CREATE OR REPLACE FUNCTION public.handle_new_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan)
  VALUES (NEW.id, 'free')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_subscription();


-- 5. BẢNG ASSESSMENT_RESULTS
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('disc', 'mbti')),
  -- DISC: D/I/S/C scores
  score_d INTEGER,
  score_i INTEGER,
  score_s INTEGER,
  score_c INTEGER,
  -- MBTI type: INTJ, ENFP, ...
  mbti_type TEXT,
  -- Primary profile
  primary_type TEXT,
  description TEXT,
  answers JSONB,  -- Raw answers
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Assessments: xem của mình" ON public.assessment_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Assessments: thêm của mình" ON public.assessment_results FOR INSERT WITH CHECK (auth.uid() = user_id);


-- 6. HELPER FUNCTION: Check daily usage
CREATE OR REPLACE FUNCTION public.get_daily_usage(p_user_id UUID, p_type TEXT)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.ai_logs
  WHERE user_id = p_user_id
    AND type = p_type
    AND created_at >= CURRENT_DATE
    AND created_at < CURRENT_DATE + INTERVAL '1 day';
$$ LANGUAGE sql SECURITY DEFINER;
