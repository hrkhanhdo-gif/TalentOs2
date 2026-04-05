-- 20240406_feature_flags.sql
-- Quản lý bật/tắt tính năng theo từng Tổ chức (SaaS Core)

CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (org_id, feature_name)
);

-- Enable RLS
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;

-- Org Policy: User can see flags for their own organization
CREATE POLICY "org_flags_access" ON feature_flags
  USING (org_id = (auth.jwt() ->> 'org_id')::UUID)
  WITH CHECK (org_id = (auth.jwt() ->> 'org_id')::UUID);

-- Create index
CREATE INDEX IF NOT EXISTS idx_feature_flags_org_id ON feature_flags(org_id);

-- Gán các tính năng mặc định cho tổ chức "default"
INSERT INTO feature_flags (org_id, feature_name, enabled)
VALUES 
  ('00000000-0000-0000-0000-000000000000', 'cv_parsing', true),
  ('00000000-0000-0000-0000-000000000000', 'jd_generator', true),
  ('00000000-0000-0000-0000-000000000000', 'interview_coach', true),
  ('00000000-0000-0000-0000-000000000000', 'email_outreach', true)
ON CONFLICT (org_id, feature_name) DO NOTHING;
