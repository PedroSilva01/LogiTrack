-- Enable RLS if not already enabled
alter table contracts enable row level security;

-- Create contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  client_id UUID REFERENCES clients(id) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
  sla_days INTEGER NOT NULL,
  grace_period_hours INTEGER DEFAULT 0,
  penalty_enabled BOOLEAN NOT NULL DEFAULT false,
  penalty_type TEXT CHECK (penalty_type IN ('fixed', 'daily')),
  penalty_amount NUMERIC(10,2),
  max_penalty NUMERIC(10,2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add contract_id to trips table
ALTER TABLE trips
ADD COLUMN IF NOT EXISTS contract_id UUID REFERENCES contracts(id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trips_contract_id ON trips(contract_id);

-- Update existing trips to have a default contract if needed
-- This is a one-time migration for existing data
-- Note: You'll need to update this with actual contract IDs or handle existing trips appropriately
-- insert into contracts (client_id, name, start_date, end_date, sla_days, penalty)
-- select distinct 
--   t.client_id, 
--   'Contrato Padrão - ' || t.id,
--   now() - interval '1 year',
--   now() + interval '1 year',
--   7,
--   'Multa de 1% por dia de atraso'
-- from trips t
-- where t.contract_id is null
-- on conflict do nothing;

-- Update trips with the new contract
-- update trips t
-- set contract_id = c.id
-- from contracts c
-- where t.client_id = c.client_id
-- and t.contract_id is null;
