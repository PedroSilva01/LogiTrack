// TODO: This function will be implemented in the future
// Currently, it's a placeholder for the AI report generation functionality

// Simple CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

// Function to call the Gemini API
async function callGeminiAPI(prompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  
  console.log('Sending request to Gemini API with prompt:', prompt.substring(0, 200) + '...');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2000,
      }
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error('Gemini API error:', errorData);
    throw new Error(`API request failed: ${response.status} ${response.statusText} - ${errorData}`);
  }

  const data = await response.json();
  
  // Extract the generated text from the response
  if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
    return data.candidates[0].content.parts[0].text;
  } else {
    console.error('Unexpected Gemini API response format:', JSON.stringify(data, null, 2));
    throw new Error('Unexpected response format from Gemini API');
  }
}

// Main function to generate AI report
async function generateAIReport(data: any): Promise<string> {
  try {
    console.log('Generating AI report with data');
    
    const { documents = [], vehicles = [], drivers = [], trips = [] } = data;
    
    // Format the data for better readability in the prompt
    const fleetData = {
      fleetSummary: {
        totalVehicles: vehicles.length,
        totalDrivers: drivers.length,
        activeTrips: trips.filter((t: any) => t.status === 'Em trânsito').length,
        completedTrips: trips.filter((t: any) => t.status === 'Concluída').length,
      },
      upcomingExpirations: documents
        .filter((doc: any) => {
          const expiryDate = new Date(doc.expiry_date);
          const today = new Date();
          const thirtyDaysFromNow = new Date();
          thirtyDaysFromNow.setDate(today.getDate() + 30);
          return expiryDate > today && expiryDate <= thirtyDaysFromNow;
        })
        .map((doc: any) => ({
          type: doc.type,
          expiryDate: doc.expiry_date,
          for: doc.driver_id 
            ? `Driver: ${drivers.find((d: any) => d.id === doc.driver_id)?.name || 'Unknown'}`
            : `Vehicle: ${vehicles.find((v: any) => v.id === doc.vehicle_id)?.name || 'Unknown'}`,
        })),
      activeTrips: trips
        .filter((t: any) => t.status === 'Em trânsito')
        .map((trip: any) => ({
          from: trip.origin,
          to: trip.destination,
          driver: drivers.find((d: any) => d.id === trip.driver_id)?.name || 'Unknown',
          vehicle: vehicles.find((v: any) => v.id === trip.vehicle_id)?.name || 'Unknown',
          estimatedCompletion: trip.end_date || 'Not specified',
        })),
    };

    const prompt = `You are an AI assistant specialized in logistics and fleet operations. 
    Generate a detailed fleet management report in Portuguese based on the following data:
    
    Fleet Summary:
    - Total Vehicles: ${fleetData.fleetSummary.totalVehicles}
    - Total Drivers: ${fleetData.fleetSummary.totalDrivers}
    - Active Trips: ${fleetData.fleetSummary.activeTrips}
    - Completed Trips: ${fleetData.fleetSummary.completedTrips}
    
    Upcoming Document Expirations (next 30 days):
    ${fleetData.upcomingExpirations.length > 0 
      ? fleetData.upcomingExpirations.map((e: any) => 
          `- ${e.type} expira em ${e.expiryDate} para ${e.for}`
        ).join('\n    ')
      : 'No upcoming expirations in the next 30 days'}
    
    Active Trips:
    ${fleetData.activeTrips.length > 0 
      ? fleetData.activeTrips.map((t: any) => 
          `- ${t.driver} está dirigindo ${t.vehicle} de ${t.from} para ${t.to} (conclusão estimada: ${t.estimatedCompletion})`
        ).join('\n    ')
      : 'No active trips at the moment'}
    
    Please provide a detailed report in Portuguese that includes:
    1. An executive summary of the fleet status
    2. Analysis of upcoming document expirations and their impact
    3. Overview of active trips and any potential issues
    4. Recommendations for improving fleet operations
    5. Any compliance or maintenance concerns that need attention
    
    Format the response in clear, well-structured markdown with appropriate headings.`;

    console.log('Sending prompt to Gemini API');
    const apiKey = Deno.env.get('GEMINI_API_KEY') || 'AIzaSyCNr2SMfKwayRUAh8F7r03MpVweyG8fQD4';
    const report = await callGeminiAPI(prompt, apiKey);
    return report;
  } catch (error) {
    console.error('Error in generateAIReport:', error);
    throw error;
  }
}

// Main request handler
Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Only accept POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: corsHeaders }
      );
    }

    // Parse request body
    const requestData = await req.json();
    
    // Generate the AI report
    const report = await generateAIReport(requestData);
    
    // Return the generated report
    return new Response(
      JSON.stringify({ report }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  } catch (error) {
    console.error('Error handling request:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Internal server error' 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});
