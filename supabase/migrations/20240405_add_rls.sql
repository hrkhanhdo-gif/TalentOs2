-- 20240405_add_rls.sql
-- Enable RLS and add org_id to all data tables

DO $$
DECLARE
    t text;
    tables text[] := ARRAY[
        'profiles', 'sources', 'pipeline_stages', 'projects', 'candidates',
        'activity_logs', 'tickets', 'interviews', 'interview_assignments',
        'applications', 'application_stage_history', 'recruiters',
        'scorecard_templates', 'evaluations', 'email_logs', 'test_questions',
        'test_templates', 'test_sessions', 'test_attempts', 'onboarding_processes',
        'onboarding_submissions', 'probation_records', 'probation_tasks',
        'company_info', 'company_addresses', 'company_signers', 'system_settings',
        'offers', 'social_conversations', 'social_messages', 'social_posts',
        'notes', 'news', 'chat_sessions', 'candidate_profiles',
        'candidate_subscriptions', 'ai_usage_logs', 'employer_profiles',
        'external_mail_accounts', 'news'
    ];
BEGIN
    FOR t IN SELECT unnest(tables) LOOP
        -- Check if table exists before proceeding
        IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = t) THEN
            -- Add org_id column if it doesn't exist
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) DEFAULT ''00000000-0000-0000-0000-000000000000'';', t);
            
            -- Create index if not exists
            EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_org_id ON %I(org_id);', t, t);
            
            -- Enable RLS
            EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
            
            -- Drop existing policies to avoid duplicates
            EXECUTE format('DROP POLICY IF EXISTS "org_policy" ON %I;', t);
            EXECUTE format('DROP POLICY IF EXISTS "email_policy" ON %I;', t);
            EXECUTE format('DROP POLICY IF EXISTS "admin_policy" ON %I;', t);

            -- Create org_policy: Access based on org_id in JWT
            EXECUTE format('CREATE POLICY "org_policy" ON %I USING (org_id = (auth.jwt() ->> ''org_id'')::UUID) WITH CHECK (org_id = (auth.jwt() ->> ''org_id'')::UUID);', t);
            
            -- Create email_policy: Access based on email membership in organization_members
            EXECUTE format('CREATE POLICY "email_policy" ON %I USING (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = %I.org_id AND om.email = auth.jwt() ->> ''email'')) WITH CHECK (EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = %I.org_id AND om.email = auth.jwt() ->> ''email''));', t, t, t);
            
            -- Create admin_policy: Super admin bypass
            EXECUTE format('CREATE POLICY "admin_policy" ON %I USING ((auth.jwt() ->> ''role'') = ''super_admin'');', t);
        END IF;
    END LOOP;
END $$;

-- Specific policies for organizations and organization_members
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "org_member_access" ON organizations;
CREATE POLICY "org_member_access" ON organizations
  USING (
    id = (auth.jwt() ->> 'org_id')::UUID OR 
    EXISTS (SELECT 1 FROM organization_members om WHERE om.org_id = id AND om.email = auth.jwt() ->> 'email') OR
    (auth.jwt() ->> 'role') = 'super_admin'
  );

ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "member_org_access" ON organization_members;
CREATE POLICY "member_org_access" ON organization_members
  USING (
    org_id = (auth.jwt() ->> 'org_id')::UUID OR 
    EXISTS (SELECT 1 FROM organization_members om2 WHERE om2.org_id = org_id AND om2.email = auth.jwt() ->> 'email') OR
    (auth.jwt() ->> 'role') = 'super_admin'
  );
