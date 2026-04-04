-- Phase 15: TalentSocial & TalentChat Migration

-- 1. Bảng lưu trữ hội thoại đa kênh
CREATE TABLE IF NOT EXISTS social_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source TEXT NOT NULL, -- 'Career', 'Facebook', 'Zalo'
    external_id TEXT, -- ID của khách hàng từ platform bên ngoài
    customer_name TEXT,
    customer_avatar TEXT,
    status TEXT DEFAULT 'Open', -- 'Open', 'Closed', 'Archived'
    last_message TEXT,
    last_message_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Bảng lưu trữ tin nhắn chi tiết
CREATE TABLE IF NOT EXISTS social_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES social_conversations(id) ON DELETE CASCADE,
    sender_role TEXT NOT NULL, -- 'Recruiter', 'Candidate', 'System', 'Bot'
    sender_name TEXT,
    content TEXT NOT NULL,
    attachment_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Bảng lưu trữ bài đăng mạng xã hội
CREATE TABLE IF NOT EXISTS social_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    platforms JSONB DEFAULT '[]', -- ['Facebook', 'LinkedIn']
    media_urls JSONB DEFAULT '[]',
    status TEXT DEFAULT 'Draft', -- 'Draft', 'Scheduled', 'Published'
    scheduled_for TIMESTAMPTZ,
    author_id UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexing for performance
CREATE INDEX IF NOT EXISTS idx_social_messages_convo ON social_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_social_conversations_source ON social_conversations(source);

-- RLS Policies
ALTER TABLE social_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read/write for now (Dev mode)
CREATE POLICY "Allow all authenticated for social_conversations" ON social_conversations FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all authenticated for social_messages" ON social_messages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all authenticated for social_posts" ON social_posts FOR ALL USING (auth.role() = 'authenticated');
