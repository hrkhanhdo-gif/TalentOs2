-- Migration: Create ticket_costs table
-- Description: Stores recruitment costs associated with specific tickets and sources.

CREATE TABLE IF NOT EXISTS ticket_costs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    source_name TEXT NOT NULL,
    amount BIGINT DEFAULT 0,
    currency TEXT DEFAULT 'VND',
    date DATE DEFAULT CURRENT_DATE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE ticket_costs ENABLE ROW LEVEL SECURITY;

-- RLS Policy: View
CREATE POLICY "Users can view costs of their organization" 
ON ticket_costs FOR SELECT 
USING (org_id = (SELECT org_id FROM profiles WHERE id = auth.uid()));

-- RLS Policy: Insert
CREATE POLICY "Users can insert costs for their organization" 
ON ticket_costs FOR INSERT 
WITH CHECK (org_id = (SELECT org_id FROM profiles WHERE id = auth.uid()));

-- RLS Policy: Update
CREATE POLICY "Users can update costs of their organization" 
ON ticket_costs FOR UPDATE 
USING (org_id = (SELECT org_id FROM profiles WHERE id = auth.uid()));

-- RLS Policy: Delete
CREATE POLICY "Users can delete costs of their organization" 
ON ticket_costs FOR DELETE 
USING (org_id = (SELECT org_id FROM profiles WHERE id = auth.uid()));

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ticket_costs_org_id ON ticket_costs(org_id);
CREATE INDEX IF NOT EXISTS idx_ticket_costs_ticket_id ON ticket_costs(ticket_id);
