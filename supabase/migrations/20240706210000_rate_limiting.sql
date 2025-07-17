CREATE OR REPLACE FUNCTION check_rate_limit(
  user_id UUID,
  max_requests INT = 100,
  interval_seconds INT = 60
) RETURNS BOOLEAN AS $$
DECLARE
  request_count INT;
BEGIN
  SELECT COUNT(*) INTO request_count
  FROM request_logs
  WHERE user_id = $1
    AND created_at > NOW() - (interval_seconds || ' seconds')::INTERVAL;

  IF request_count >= max_requests THEN
    RETURN FALSE;
  END IF;

  INSERT INTO request_logs (user_id) VALUES ($1);
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;