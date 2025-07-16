-- First, let's check the current constraints
SELECT conname, conrelid::regclass, confrelid::regclass, conkey, confkey
FROM pg_constraint 
WHERE conrelid = 'trips'::regclass 
AND confrelid = 'contracts'::regclass;

-- If there are multiple constraints, drop the extra ones
-- (Replace 'constraint_name' with the actual constraint names from the query above)
-- ALTER TABLE trips DROP CONSTRAINT IF EXISTS constraint_name;

-- Ensure we have exactly one foreign key relationship
DO $$
BEGIN
    -- Check if the constraint already exists
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_constraint 
        WHERE conname = 'fk_trips_contracts'
    ) THEN
        -- Add the constraint with a specific name
        ALTER TABLE trips 
        ADD CONSTRAINT fk_trips_contracts 
        FOREIGN KEY (contract_id) 
        REFERENCES contracts(id)
        ON DELETE SET NULL;
    END IF;
END $$;

-- Update the RLS policy to be more specific
DROP POLICY IF EXISTS "Users can view trips with their contracts" ON trips;

CREATE POLICY "Users can view trips with their contracts"
ON trips
FOR SELECT
USING (
  -- Either the trip has no contract (legacy data)
  contract_id IS NULL
  OR
  -- Or the user is the owner of the trip's contract
  EXISTS (
    SELECT 1 FROM contracts 
    WHERE contracts.id = trips.contract_id 
    AND contracts.client_id = auth.uid()
  )
);

-- Update the trips query to use the explicit relationship
COMMENT ON COLUMN trips.contract_id IS 'References contracts(id) - The contract associated with this trip';
