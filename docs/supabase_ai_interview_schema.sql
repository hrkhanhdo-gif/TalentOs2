-- ==========================================
-- SQL SCHEMA FOR PHASE 4: AI INTERVIEW ENGINE
-- ==========================================

-- 1. Bảng Phiên phỏng vấn (Interview Sessions)
CREATE TABLE IF NOT EXISTS public.interview_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    position TEXT NOT NULL,
    language TEXT DEFAULT 'vi',
    duration INTEGER DEFAULT 15,
    cv_url TEXT,
    overall_score FLOAT,
    overall_feedback TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Bảng Danh sách câu hỏi (Interview Questions)
CREATE TABLE IF NOT EXISTS public.interview_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Bảng Phản hồi & Đánh giá (Interview Responses/Evaluations)
CREATE TABLE IF NOT EXISTS public.interview_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES public.interview_questions(id) ON DELETE CASCADE,
    transcript TEXT,
    audio_url TEXT,
    score FLOAT,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Kích hoạt RLS
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_responses ENABLE ROW LEVEL SECURITY;

-- 5. Policies
DROP POLICY IF EXISTS "Users can see their own sessions" ON public.interview_sessions;
CREATE POLICY "Users can see their own sessions" ON public.interview_sessions
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can see questions for their sessions" ON public.interview_questions;
CREATE POLICY "Users can see questions for their sessions" ON public.interview_questions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.interview_sessions 
            WHERE id = interview_questions.session_id AND user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can manage their responses" ON public.interview_responses;
CREATE POLICY "Users can manage their responses" ON public.interview_responses
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.interview_sessions 
            WHERE id = interview_responses.session_id AND user_id = auth.uid()
        )
    );
