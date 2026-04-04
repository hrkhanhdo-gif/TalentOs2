-- ==========================================
-- FIX SCHEMA FOR TEST_ATTEMPTS (AI INTERVIEW)
-- ==========================================

-- 1. Thêm các cột thiếu vào bảng test_attempts
ALTER TABLE public.test_attempts 
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Test',
ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS invite_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS feedback TEXT,
ADD COLUMN IF NOT EXISTS tracking_enabled BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS candidate_consent BOOLEAN DEFAULT FALSE;

-- 2. Cập nhật Ràng buộc (Constraint) cho status nếu cần
-- Lưu ý: Postgres không cho phép sửa trực tiếp CHECK constraint, 
-- ta cần xóa và tạo lại nếu muốn thêm 'Scheduled'.
-- Tuy nhiên, để an toàn và nhanh chóng, ta có thể bỏ qua CHECK này nếu nó gây lỗi, 
-- hoặc chạy lệnh dưới đây:

DO $$
BEGIN
    ALTER TABLE public.test_attempts DROP CONSTRAINT IF EXISTS test_attempts_status_check;
    ALTER TABLE public.test_attempts ADD CONSTRAINT test_attempts_status_check 
        CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Expired', 'Scheduled'));
EXCEPTION
    WHEN undefined_object THEN
        -- Nếu không có constraint này thì thôi
        NULL;
END $$;
