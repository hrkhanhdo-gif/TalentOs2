-- ==========================================
-- UPDATE SQL SCHEMA FOR PHASE 11: OFFERS & TALENT POOL
-- ==========================================

-- 1. Thêm cột is_talent_pool vào bảng candidates (Nếu chưa có)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'candidates'
          AND column_name = 'is_talent_pool'
    ) THEN
        ALTER TABLE public.candidates
        ADD COLUMN is_talent_pool BOOLEAN DEFAULT false;
    END IF;
END $$;


-- 2. Tạo bảng offers
CREATE TABLE IF NOT EXISTS public.offers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES public.candidates(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    department TEXT,
    position TEXT,
    basic_salary NUMERIC NOT NULL,
    allowance NUMERIC DEFAULT 0,
    probation_salary_percent NUMERIC DEFAULT 85,
    probation_months NUMERIC DEFAULT 2,
    onboarding_date DATE,
    status TEXT DEFAULT 'Draft', -- 'Draft', 'Pending HR', 'Pending Manager', 'Approved', 'Sent', 'Accepted', 'Declined'
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Bật RLS cho bảng offers
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

-- Tạo Policy cho bảng offers
DROP POLICY IF EXISTS "Allow all for authenticated users" ON public.offers;
CREATE POLICY "Allow all for authenticated users" ON public.offers 
FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
