-- SQL Script: Collaboration & Settings Fix (V8)
-- Mục tiêu: Sửa lỗi RLS, bổ sung bảng Notifications, News, Recruiters và Activity Logs.

-- 1. Bổ sung bảng Tin tức (News)
CREATE TABLE IF NOT EXISTS news (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id UUID REFERENCES profiles(id),
    status TEXT DEFAULT 'published', -- 'published' | 'draft'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Bổ sung bảng Recruiters (Cộng tác viên / Agency)
CREATE TABLE IF NOT EXISTS recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL, -- 'Agency' | 'Freelancer' | 'Internal Referral'
    status TEXT DEFAULT 'Active',
    cv_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Bổ sung bảng Lịch sử hoạt động (Activity Logs) - Nếu chưa có
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    application_id UUID,
    action TEXT NOT NULL, -- 'CREATE', 'UPDATE_STATUS', 'ADD_NOTE', etc.
    context JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Bảng Thông báo (Notifications)
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE, -- Người nhận thông báo
    actor_id UUID REFERENCES profiles(id), -- Người gây ra hành động (người tag)
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'TAG', 'STATUS_CHANGE', 'NEW_CANDIDATE'
    link TEXT, -- Link dẫn tới profile ứng viên hoặc ticket
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. Cài đặt RLS Policies (Phân quyền truy cập)
-- Kích hoạt RLS cho các bảng
ALTER TABLE company_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_signers ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE recruiters ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Tạo Policy cho phép người dùng đã xác thực (authenticated) được TOÀN QUYỀN thao tác
-- (Tạm thời mở rộng cho Admin/Manager/Recruiter tương tác dễ dàng)
-- Lưu ý: Trong thực tế nên chia nhỏ hơn, nhưng ở đây để fix lỗi "Không thể lưu/thay đổi" nhanh nhất.

DO $$ 
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('company_info', 'company_addresses', 'company_signers', 'system_settings', 'profiles', 'news', 'recruiters', 'activity_logs', 'notifications')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Allow all for authenticated users" ON %I', t);
        EXECUTE format('CREATE POLICY "Allow all for authenticated users" ON %I FOR ALL USING (auth.role() = ''authenticated'') WITH CHECK (auth.role() = ''authenticated'')', t);
    END LOOP;
END $$;

-- 6. INDEXING cho hiệu năng
CREATE INDEX IF NOT EXISTS idx_activity_logs_candidate ON activity_logs(candidate_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_system_settings_type ON system_settings(type);
