-- create_probation_tables_v2.sql
-- Run this in your Supabase SQL Editor. 
-- This version handles existing tables by ensuring the org_id column is added.

-- 1. Create tables if they don't exist
CREATE TABLE IF NOT EXISTS public.probation_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    mentor_id UUID REFERENCES public.profiles(id),
    department_id UUID,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Passed', 'Failed', 'Terminated')),
    evaluation_score INTEGER,
    final_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.probation_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    probation_id UUID NOT NULL REFERENCES public.probation_records(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'General',
    due_date DATE,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Ensure org_id column exists (Safe for existing tables)
ALTER TABLE public.probation_records ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES public.organizations(id) DEFAULT '00000000-0000-0000-0000-000000000000';
ALTER TABLE public.probation_tasks ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES public.organizations(id) DEFAULT '00000000-0000-0000-0000-000000000000';

-- 3. Enable RLS
ALTER TABLE public.probation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probation_tasks ENABLE ROW LEVEL SECURITY;

-- 4. Create Indexes
CREATE INDEX IF NOT EXISTS idx_probation_records_candidate_id ON public.probation_records(candidate_id);
CREATE INDEX IF NOT EXISTS idx_probation_records_org_id ON public.probation_records(org_id);
CREATE INDEX IF NOT EXISTS idx_probation_tasks_probation_id ON public.probation_tasks(probation_id);
CREATE INDEX IF NOT EXISTS idx_probation_tasks_org_id ON public.probation_tasks(org_id);

-- 5. Add Policies (Safe Re-run)
DO $$
BEGIN
    -- For probation_records
    DROP POLICY IF EXISTS "org_policy" ON public.probation_records;
    CREATE POLICY "org_policy" ON public.probation_records
        USING (org_id = (auth.jwt() ->> 'org_id')::UUID)
        WITH CHECK (org_id = (auth.jwt() ->> 'org_id')::UUID);

    DROP POLICY IF EXISTS "email_policy" ON public.probation_records;
    CREATE POLICY "email_policy" ON public.probation_records
        USING (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = probation_records.org_id AND om.email = auth.jwt() ->> 'email'))
        WITH CHECK (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = probation_records.org_id AND om.email = auth.jwt() ->> 'email'));

    -- For probation_tasks
    DROP POLICY IF EXISTS "org_policy" ON public.probation_tasks;
    CREATE POLICY "org_policy" ON public.probation_tasks
        USING (org_id = (auth.jwt() ->> 'org_id')::UUID)
        WITH CHECK (org_id = (auth.jwt() ->> 'org_id')::UUID);

    DROP POLICY IF EXISTS "email_policy" ON public.probation_tasks;
    CREATE POLICY "email_policy" ON public.probation_tasks
        USING (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = probation_tasks.org_id AND om.email = auth.jwt() ->> 'email'))
        WITH CHECK (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = probation_tasks.org_id AND om.email = auth.jwt() ->> 'email'));
END $$;
