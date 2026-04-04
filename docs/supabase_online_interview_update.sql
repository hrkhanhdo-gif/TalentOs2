-- ==========================================
-- UPDATE SQL SCHEMA FOR PHASE 12: ONLINE INTERVIEW OPTION
-- ==========================================

-- 1. Thêm cột type vào bảng interviews (Nếu chưa có)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'interviews'
          AND column_name = 'type'
    ) THEN
        ALTER TABLE public.interviews
        ADD COLUMN type TEXT DEFAULT 'Onsite' CHECK (type IN ('Onsite', 'Online'));
    END IF;
END $$;
