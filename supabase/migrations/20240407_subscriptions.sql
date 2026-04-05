-- 20240407_subscriptions.sql
-- Quản lý gói cước và đo lường sử dụng cho Tổ chức (SaaS Billing)

-- 1. Bảng gói cước (Subscriptions)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  plan_id TEXT NOT NULL, -- 'free', 'pro', 'enterprise'
  status TEXT NOT NULL, -- 'active', 'trialing', 'past_due', 'canceled'
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT false,
  trial_ends_at TIMESTAMP WITH TIME ZONE,
  is_trial BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (org_id)
);

-- 2. Bảng đo lường sử dụng (Usage Metering)
-- Dùng để giới hạn số lượng AI gọi, số lượng CV quét, v.v.
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

-- Policies for subscriptions
CREATE POLICY "org_subscription_access" ON subscriptions
  USING (org_id = (auth.jwt() ->> 'org_id')::UUID)
  WITH CHECK (org_id = (auth.jwt() ->> 'org_id')::UUID);

-- Policies for usage_logs
CREATE POLICY "org_usage_access" ON usage_logs
  USING (org_id = (auth.jwt() ->> 'org_id')::UUID)
  WITH CHECK (org_id = (auth.jwt() ->> 'org_id')::UUID);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_org ON subscriptions(org_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_org_date ON usage_logs(org_id, created_at);

-- Gán gói mặc định cho tổ chức "default"
INSERT INTO subscriptions (org_id, plan_id, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'enterprise', 'active')
ON CONFLICT (org_id) DO NOTHING;
