-- SQL Migration for Multi-Tenant Architecture (TalentOS ats-v8)
-- Script thêm cột 'org_id' và bật RLS cho các bảng ĐÃ TỒN TẠI.
-- Các bảng chưa tồn tại sẽ được BỎ QUA an toàn (không báo lỗi).

DO $$ 
DECLARE
    t text;
    tables_to_update text[] := ARRAY[
        'candidates', 'projects', 'tickets', 'interviews', 'pipeline_stages',
        'rooms', 'internal_events',
        'scorecard_templates', 'evaluations', 'email_logs', 'external_mail_accounts',
        'company_info', 'company_addresses', 'company_signers',
        'system_settings', 'profiles',
        'news', 'recruiters', 'sources',
        'notifications', 'activity_logs', 
        'onboarding_processes', 'onboarding_submissions',
        'probation_records', 'probation_tasks',
        'test_questions', 'test_templates', 'test_attempts', 'test_sessions',
        'social_conversations', 'social_messages', 'social_posts',
        'candidate_votes', 'applications',
        'interview_sessions', 'interview_questions', 'interview_responses'
    ];
    table_exists boolean;
BEGIN
    FOREACH t IN ARRAY tables_to_update
    LOOP
        -- Kiểm tra bảng có tồn tại không trước khi chỉnh sửa
        SELECT EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = t
        ) INTO table_exists;

        IF table_exists THEN
            -- Thêm cột org_id nếu chưa có
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS org_id UUID', t);
            
            -- Bật Row Level Security
            EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
            
            -- Xóa policy cũ rồi tạo mới
            EXECUTE format('DROP POLICY IF EXISTS "Org Isolation" ON %I', t);
            EXECUTE format(
                'CREATE POLICY "Org Isolation" ON %I
                FOR ALL
                TO authenticated
                USING (
                    org_id IS NULL
                    OR org_id::text = (auth.jwt() -> ''user_metadata'' ->> ''org_id'')
                )
                WITH CHECK (
                    org_id::text = (auth.jwt() -> ''user_metadata'' ->> ''org_id'')
                )',
                t
            );
            
            RAISE NOTICE 'Đã cập nhật bảng: %', t;
        ELSE
            RAISE NOTICE 'Bỏ qua bảng (chưa tồn tại): %', t;
        END IF;
    END LOOP;
END $$;

-- ============================================================
-- SAU KHI CHẠY SCRIPT TRÊN, gán org_id cho dữ liệu cũ (TÙY CHỌN):
-- Thay <YOUR_ORG_UUID> bằng UUID của tổ chức bạn muốn gán.
-- 
-- UPDATE candidates   SET org_id = '<YOUR_ORG_UUID>' WHERE org_id IS NULL;
-- UPDATE projects     SET org_id = '<YOUR_ORG_UUID>' WHERE org_id IS NULL;
-- UPDATE tickets      SET org_id = '<YOUR_ORG_UUID>' WHERE org_id IS NULL;
-- UPDATE interviews   SET org_id = '<YOUR_ORG_UUID>' WHERE org_id IS NULL;
-- UPDATE profiles     SET org_id = '<YOUR_ORG_UUID>' WHERE org_id IS NULL;
-- (Lặp lại cho các bảng còn lại nếu cần...)
-- ============================================================
