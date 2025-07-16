curl -X POST https://rorzzshpkqflhnoifqve.supabase.co/functions/v1/generate-ai-report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcnp6c2hwa3FmbGhub2lmcXZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MDIzODAsImV4cCI6MjA2Njk3ODM4MH0.OANPsYIDPxYIIQ4-4AW_la1mxuu1GkmYdl4zW59oZ-U]" \
  -d '{
    "data": {
      "documents": [],
      "vehicles": [],
      "drivers": [],
      "trips": []
    }
  }'
