-- Comprehensive Multi-Tenant Sync for TalentOS (ats-v8) - FINAL VERSION
-- Run this in your Supabase SQL Editor

-- 1. Ensure organizations table has all required columns (CRITICAL)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'organizations') THEN
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS slug TEXT;
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS owner_email TEXT;
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS logo_url TEXT;
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS plan_type TEXT DEFAULT 'free';
        ALTER TABLE organizations ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
    END IF;
END $$;

-- 2. Ensure feature_flags table exists
CREATE TABLE IF NOT EXISTS feature_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (org_id, feature_name)
);

-- 3. Massive Column & RLS Sync for all major tables
DO $$ 
DECLARE
    t text;
    tables_to_fix text[] := ARRAY[
        'profiles', 'organizations', 'system_settings', 'company_info', 
        'recruiters', 'sources', 'candidates', 'projects', 'tickets', 
        'interviews', 'applications', 'notifications', 'activity_logs',
        'company_addresses', 'company_signers'
    ];
BEGIN
    FOREACH t IN ARRAY tables_to_fix
    LOOP
        -- Add org_id if missing
        EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS org_id UUID', t);
        
        -- Enable RLS
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
        
        -- Policy sync (Unified approach)
        EXECUTE format('DROP POLICY IF EXISTS "Org Isolation Sync" ON %I', t);
        EXECUTE format('DROP POLICY IF EXISTS "Org Isolation" ON %I', t);
        EXECUTE format('DROP POLICY IF EXISTS "org_flags_access" ON %I', t);
        
        EXECUTE format(
            'CREATE POLICY "Org Isolation Sync" ON %I
            FOR ALL
            TO authenticated
            USING (
                org_id IS NULL 
                OR org_id::text = (auth.jwt() -> ''user_metadata'' ->> ''org_id'')
                OR org_id::text = (auth.jwt() -> ''app_metadata'' ->> ''org_id'')
            )
            WITH CHECK (
                org_id::text = (auth.jwt() -> ''user_metadata'' ->> ''org_id'')
                OR org_id::text = (auth.jwt() -> ''app_metadata'' ->> ''org_id'')
            )',
            t
        );
    END LOOP;
END $$;

-- 4. Specific table fixes for Profiles and Settings
DO $$ 
BEGIN
    ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username TEXT;
    ALTER TABLE profiles ADD COLUMN IF NOT EXISTS full_name TEXT;
    ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT;
    ALTER TABLE profiles ADD COLUMN IF NOT EXISTS department TEXT;
    ALTER TABLE profiles ADD COLUMN IF NOT EXISTS position TEXT;
EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'Could not update profiles columns';
END $$;

DO $$ 
BEGIN
    ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS type TEXT;
    ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS key TEXT;
    ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS value JSONB;
    ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'Could not update system_settings columns';
END $$;

-- 5. Reload Schema Cache (Fixes "Column not found in schema cache" errors)
NOTIFY pgrst, 'reload schema';
