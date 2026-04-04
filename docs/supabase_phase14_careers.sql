-- ==========================================
-- UPDATE SQL SCHEMA FOR PHASE 14: CAREER SITE
-- ==========================================

-- 1. Thêm cột is_public vào bảng tickets (Mặc định là false)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'tickets'
          AND column_name = 'is_public'
    ) THEN
        ALTER TABLE public.tickets
        ADD COLUMN is_public BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 2. Thêm cột salary_range vào bảng tickets
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'tickets'
          AND column_name = 'salary_range'
    ) THEN
        ALTER TABLE public.tickets
        ADD COLUMN salary_range TEXT;
    END IF;
END $$;

-- 3. Thêm cột application_token vào bảng candidates (Để candidate portal truy cập bảo mật)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'candidates'
          AND column_name = 'application_token'
    ) THEN
        ALTER TABLE public.candidates
        ADD COLUMN application_token UUID DEFAULT uuid_generate_v4();
    END IF;
END $$;
