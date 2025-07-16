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

-- Create contract_penalties table
CREATE TABLE IF NOT EXISTS contract_penalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID REFERENCES trips(id) NOT NULL,
  contract_id UUID REFERENCES contracts(id) NOT NULL,
  driver_id UUID REFERENCES drivers(id),
  vehicle_id UUID REFERENCES vehicles(id),
  delay_hours NUMERIC(5,2) NOT NULL,
  penalty_amount NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'waived')),
  triggered_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add columns to trips table
ALTER TABLE trips
ADD COLUMN IF NOT EXISTS contract_id UUID REFERENCES contracts(id),
ADD COLUMN IF NOT EXISTS unloading_time TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS sla_breach BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS penalty_flag BOOLEAN DEFAULT false;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_contracts_client_id ON contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_contract_penalties_trip_id ON contract_penalties(trip_id);
CREATE INDEX IF NOT EXISTS idx_contract_penalties_contract_id ON contract_penalties(contract_id);

-- Create RPC function for SLA metrics
CREATE OR REPLACE FUNCTION get_sla_metrics()
RETURNS TABLE (
  compliance_rate NUMERIC,
  active_contracts BIGINT,
  near_expiration BIGINT,
  breaches BIGINT
) AS $$
BEGIN
  RETURN QUERY 
  SELECT 
    (COUNT(*) FILTER (WHERE NOT sla_breach) * 100.0 / GREATEST(COUNT(*), 1)) AS compliance_rate,
    COUNT(*) FILTER (WHERE contracts.status = 'active') AS active_contracts,
    COUNT(*) FILTER (WHERE contracts.end_date BETWEEN NOW() AND NOW() + INTERVAL '30 days') AS near_expiration,
    COUNT(*) FILTER (WHERE sla_breach) AS breaches
  FROM trips
  JOIN contracts ON trips.contract_id = contracts.id
  WHERE trips.status = 'completed';
END;
$$ LANGUAGE plpgsql;
