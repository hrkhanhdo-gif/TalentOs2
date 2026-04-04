-- ==========================================
-- SQL SCHEMA FOR PHASE 12: TEST CENTER
-- ==========================================

-- 1. Ngân hàng câu hỏi (test_questions)
CREATE TABLE IF NOT EXISTS public.test_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT NOT NULL CHECK (type IN ('Multiple Choice', 'Coding', 'Case Study', 'File Upload')),
    category TEXT NOT NULL, -- e.g., 'Technical', 'Logic', 'English'
    content TEXT NOT NULL,
    options JSONB, -- { options: ["A", "B", "C"], correct_index: 0 } cho trắc nghiệm
    correct_answer TEXT,
    difficulty TEXT DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    created_by UUID REFERENCES auth.users(id)
);

-- 2. Mẫu đề thi (test_templates)
CREATE TABLE IF NOT EXISTS public.test_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    duration_minutes INTEGER DEFAULT 30,
    passing_score INTEGER DEFAULT 50,
    questions JSONB, -- Danh sách IDs câu hỏi: ["id1", "id2", ...]
    settings JSONB DEFAULT '{"randomize": false, "show_result_immediately": false}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    created_by UUID REFERENCES auth.users(id)
);

-- 3. Lượt làm bài của ứng viên (test_attempts)
CREATE TABLE IF NOT EXISTS public.test_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES public.candidates(id) ON DELETE CASCADE,
    template_id UUID REFERENCES public.test_templates(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Expired')),
    score FLOAT DEFAULT 0,
    answers JSONB, -- { "q_id_1": "answer", ... }
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;

-- Policies (Simple)
CREATE POLICY "Allow authenticated access to test_questions" ON public.test_questions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated access to test_templates" ON public.test_templates FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated access to test_attempts" ON public.test_attempts FOR ALL USING (auth.role() = 'authenticated');
