-- ==========================================
-- B2C & B2B COMMERCIAL SPLIT SCHEMA UPDATE
-- ==========================================

-- 1. TẠO BẢNG CANDIDATE (B2C)
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.candidate_subscriptions (
    candidate_id UUID PRIMARY KEY REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    plan_tier TEXT DEFAULT 'Free' CHECK (plan_tier IN ('Free', 'Pro')),
    valid_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    feature TEXT NOT NULL, 
    tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. ĐỔI TÊN VÀ TẠO BẢNG EMPLOYER (B2B)
-- Bảng company_info đã có, ta thêm các cột cho gói cước ATS
ALTER TABLE public.company_info ADD COLUMN IF NOT EXISTS ats_plan_tier TEXT DEFAULT 'Startup' CHECK (ats_plan_tier IN ('Startup', 'Professional', 'Enterprise'));
ALTER TABLE public.company_info ADD COLUMN IF NOT EXISTS ats_valid_until TIMESTAMP WITH TIME ZONE;

-- Tạo bảng employer_profiles
CREATE TABLE IF NOT EXISTS public.employer_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.company_info(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'Recruiter' CHECK (role IN ('CompanyAdmin', 'Recruiter', 'Manager', 'Viewer')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- CẤP QUYỀN RLS CƠ BẢN
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own candidate profile" ON public.candidate_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own candidate profile" ON public.candidate_profiles FOR UPDATE USING (auth.uid() = id);

ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own employer profile" ON public.employer_profiles FOR SELECT USING (auth.uid() = id);

-- 3. CẬP NHẬT RLS (ROW LEVEL SECURITY) CHO B2B TICKET/PROJECT
-- Thêm company_id vào projects, tickets (Bắt buộc cho multi-tenant)
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.company_info(id) ON DELETE CASCADE;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.company_info(id) ON DELETE CASCADE;

-- 4. VIẾT LẠI TRIGGER XỬ LÝ ĐĂNG KÝ
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  user_type TEXT;
  new_company_id UUID;
BEGIN
  -- Lấy role từ metadata truyền vào khi đăng ký
  user_type := COALESCE(new.raw_user_meta_data->>'role', 'candidate');

  IF user_type = 'candidate' THEN
      INSERT INTO public.candidate_profiles (id, email, full_name)
      VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
      
      INSERT INTO public.candidate_subscriptions (candidate_id, plan_tier)
      VALUES (new.id, 'Free');
      
  ELSIF user_type = 'employer' THEN
      -- Nếu frontend truyền company_name lúc đăng ký, ta tạo sẵn 1 company
      IF new.raw_user_meta_data->>'company_name' IS NOT NULL THEN
          INSERT INTO public.company_info (name, email)
          VALUES (new.raw_user_meta_data->>'company_name', new.email)
          RETURNING id INTO new_company_id;
      END IF;

      INSERT INTO public.employer_profiles (id, company_id, email, full_name, role)
      VALUES (new.id, new_company_id, new.email, new.raw_user_meta_data->>'full_name', 'CompanyAdmin');
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
