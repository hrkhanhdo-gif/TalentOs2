-- 20240404_create_organizations.sql
-- Create organizations table and default organization
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default organization for existing data
INSERT INTO organizations (id, name, owner_email)
VALUES ('00000000-0000-0000-0000-000000000000', 'default', 'default@domain.com')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','member','viewer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (org_id, email)
);

-- Insert default owner as member
INSERT INTO organization_members (org_id, email, role)
VALUES ('00000000-0000-0000-0000-000000000000', 'default@domain.com', 'owner')
ON CONFLICT (org_id, email) DO NOTHING;
