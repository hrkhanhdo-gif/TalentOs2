-- Create table for CV templates
CREATE TABLE IF NOT EXISTS public.cv_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    thumbnail_url TEXT,
    component_name TEXT NOT NULL, -- The React component to render
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create table for candidate CVs
CREATE TABLE IF NOT EXISTS public.candidate_cvs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT DEFAULT 'CV chưa đặt tên',
    template_id UUID REFERENCES public.cv_templates(id),
    content JSONB NOT NULL DEFAULT '{}', -- Main CV content (sections, text)
    settings JSONB NOT NULL DEFAULT '{
        "fontFamily": "Inter",
        "fontSize": "medium",
        "primaryColor": "#3b82f6",
        "lineSpacing": 1.5,
        "layout": []
    }', -- Visual settings and drag & drop order
    thumbnail_url TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.cv_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_cvs ENABLE ROW LEVEL SECURITY;

-- Policies for cv_templates (Readable by everyone)
CREATE POLICY "Templates are readable by everyone" ON public.cv_templates
    FOR SELECT USING (true);

-- Policies for candidate_cvs (Only owner can manage)
CREATE POLICY "Candidates can manage their own CVs" ON public.candidate_cvs
    FOR ALL USING (auth.uid() = candidate_id);

-- Add some default templates
INSERT INTO public.cv_templates (name, component_name, is_premium) VALUES 
('Standard', 'StandardTemplate', false),
('Modern', 'ModernTemplate', false),
('Creative', 'CreativeTemplate', true);
