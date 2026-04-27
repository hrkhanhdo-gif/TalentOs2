-- Migration to support Save & Resume for AI Interview
ALTER TABLE public.interview_sessions 
ADD COLUMN IF NOT EXISTS current_question_index INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS responses_json JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS interviewer_gender TEXT DEFAULT 'Female',
ADD COLUMN IF NOT EXISTS difficulty_level TEXT DEFAULT 'Medium',
ADD COLUMN IF NOT EXISTS question_count INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS jd_text TEXT;

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_interview_status ON public.interview_sessions(status);
