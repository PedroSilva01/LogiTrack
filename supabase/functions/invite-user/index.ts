import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email, role } = await req.json();

    // 1. Create Supabase Admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 2. Generate an invitation link
    const { data, error: inviteError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'invite',
      email: email,
      data: { role: role },
    });

    if (inviteError) {
      throw inviteError;
    }
    const inviteLink = data.properties.action_link;

    // 3. Send the email using Mailjet
    const mailjetApiKey = Deno.env.get('MAILJET_API_KEY');
    const mailjetSecretKey = Deno.env.get('MAILJET_SECRET_KEY');

    if (!mailjetApiKey || !mailjetSecretKey) {
      throw new Error('Mailjet API keys are not set in environment variables.');
    }

    const mailjetResponse = await fetch('https://api.mailjet.com/v3.1/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + btoa(`${mailjetApiKey}:${mailjetSecretKey}`),
      },
      body: JSON.stringify({
        Messages: [
          {
            From: {
              Email: 'contato@teachlyze.com',
              Name: 'Fontenele App',
            },
            To: [
              {
                Email: email,
              },
            ],
            Subject: 'Você foi convidado para se juntar à plataforma Fontenele',
            HTMLPart:
              `<h3>Olá!</h3>
               <p>Você recebeu um convite para se juntar à nossa plataforma. Clique no link abaixo para aceitar:</p>
               <a href="${inviteLink}">Aceitar Convite</a>
               <p>Se você não solicitou este convite, por favor, ignore este e-mail.</p>`,
          },
        ],
      }),
    });

    if (!mailjetResponse.ok) {
      const errorBody = await mailjetResponse.json();
      throw new Error(`Mailjet API Error: ${errorBody.ErrorMessage}`);
    }

    return new Response(JSON.stringify({ message: 'Invitation sent successfully!' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
