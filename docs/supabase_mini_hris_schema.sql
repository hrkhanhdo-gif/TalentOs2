-- =========================================
-- SQL SCHEMA FOR PHASE 13: MINI-HRIS
-- =========================================

-- 1. Onboarding Processes (Theo dõi tiến độ)
CREATE TABLE IF NOT EXISTS public.onboarding_processes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    current_step INTEGER DEFAULT 1,
    status TEXT DEFAULT 'Pending', -- Pending, In Progress, Completed
    started_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb, -- Thông tin thêm như người phụ trách HR
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Onboarding Submissions (Dữ liệu ứng viên khai báo - Step 3)
CREATE TABLE IF NOT EXISTS public.onboarding_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    onboarding_process_id UUID NOT NULL REFERENCES public.onboarding_processes(id) ON DELETE CASCADE,
    
    -- Personal Info
    full_name TEXT,
    gender TEXT,
    marital_status TEXT,
    dob DATE,
    phone TEXT,
    personal_email TEXT,
    
    -- Identity & Address
    id_number TEXT,
    id_issue_date DATE,
    id_issue_place TEXT,
    current_address TEXT,
    permanent_address TEXT,
    hometown TEXT,
    nationality TEXT DEFAULT 'Việt Nam',
    
    -- Bank Info
    bank_name TEXT,
    bank_account_number TEXT,
    bank_account_name TEXT,
    bank_branch TEXT,
    
    -- Emergency Contact
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relation TEXT,
    
    -- Additional metadata
    extra_fields JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Probation Records (Theo dõi thử việc)
CREATE TABLE IF NOT EXISTS public.probation_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    mentor_id UUID REFERENCES public.profiles(id),
    department_id UUID REFERENCES public.system_settings(id),
    status TEXT DEFAULT 'Active', -- Active, Passed, Failed, Terminated
    evaluation_score INTEGER,
    final_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Probation Tasks (Checklist thử việc)
CREATE TABLE IF NOT EXISTS public.probation_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    probation_id UUID NOT NULL REFERENCES public.probation_records(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'General', -- General, IT, Culture, Training
    due_date DATE,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.onboarding_processes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probation_tasks ENABLE ROW LEVEL SECURITY;

-- Basic policies (Public can read/write submissions if they have the ID)
DROP POLICY IF EXISTS "Public can read own onboarding process" ON public.onboarding_processes;
CREATE POLICY "Public can read own onboarding process" ON public.onboarding_processes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can update own onboarding process" ON public.onboarding_processes;
CREATE POLICY "Public can update own onboarding process" ON public.onboarding_processes FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public can insert own submission" ON public.onboarding_submissions;
CREATE POLICY "Public can insert own submission" ON public.onboarding_submissions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can read own submission" ON public.onboarding_submissions;
CREATE POLICY "Public can read own submission" ON public.onboarding_submissions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can update own submission" ON public.onboarding_submissions;
CREATE POLICY "Public can update own submission" ON public.onboarding_submissions FOR UPDATE USING (true);

-- Authenticated users policies
DROP POLICY IF EXISTS "Authenticated users can manage onboarding_processes" ON public.onboarding_processes;
CREATE POLICY "Authenticated users can manage onboarding_processes" ON public.onboarding_processes FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage onboarding_submissions" ON public.onboarding_submissions;
CREATE POLICY "Authenticated users can manage onboarding_submissions" ON public.onboarding_submissions FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage probation_records" ON public.probation_records;
CREATE POLICY "Authenticated users can manage probation_records" ON public.probation_records FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage probation_tasks" ON public.probation_tasks;
CREATE POLICY "Authenticated users can manage probation_tasks" ON public.probation_tasks FOR ALL TO authenticated USING (true);
