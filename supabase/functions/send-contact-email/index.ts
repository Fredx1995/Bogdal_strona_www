import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ContactFormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  flightDate: string;
  package: string;
  message: string;
  timestamp: string;
  source: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const formData: ContactFormData = await req.json()

    // Walidacja danych
    if (!formData.firstName || !formData.phone || !formData.email) {
      throw new Error('Brakuje wymaganych pól: imię, telefon, email')
    }

    // Przygotowanie treści emaila
    const emailSubject = `Nowe zapytanie z formularza kontaktowego - ${formData.firstName} ${formData.lastName}`
    
    const emailBody = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Nowe zapytanie - Loty pod Skrzydłem</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #374151; }
        .value { margin-top: 5px; padding: 8px; background: white; border-radius: 4px; border: 1px solid #d1d5db; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; }
        .highlight { background: #dbeafe; border-left: 4px solid #3b82f6; padding: 10px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🪂 Nowe zapytanie - Loty pod Skrzydłem</h1>
            <p>Otrzymano nowe zapytanie z formularza kontaktowego na stronie</p>
        </div>
        
        <div class="content">
            <div class="highlight">
                <strong>📅 Data otrzymania:</strong> ${new Date(formData.timestamp).toLocaleString('pl-PL')}
            </div>
            
            <div class="field">
                <div class="label">👤 Imię i nazwisko:</div>
                <div class="value">${formData.firstName} ${formData.lastName || ''}</div>
            </div>
            
            <div class="field">
                <div class="label">📞 Telefon:</div>
                <div class="value"><a href="tel:${formData.phone}">${formData.phone}</a></div>
            </div>
            
            <div class="field">
                <div class="label">📧 Email:</div>
                <div class="value"><a href="mailto:${formData.email}">${formData.email}</a></div>
            </div>
            
            ${formData.flightDate ? `
            <div class="field">
                <div class="label">📅 Preferowany termin lotu:</div>
                <div class="value">${new Date(formData.flightDate).toLocaleDateString('pl-PL')}</div>
            </div>
            ` : ''}
            
            ${formData.package ? `
            <div class="field">
                <div class="label">📦 Wybrany pakiet:</div>
                <div class="value">${formData.package}</div>
            </div>
            ` : ''}
            
            ${formData.message ? `
            <div class="field">
                <div class="label">💬 Wiadomość:</div>
                <div class="value">${formData.message.replace(/\n/g, '<br>')}</div>
            </div>
            ` : ''}
            
            <div class="field">
                <div class="label">🌐 Źródło:</div>
                <div class="value">${formData.source}</div>
            </div>
        </div>
        
        <div class="footer">
            <p><strong>Loty pod Skrzydłem</strong> - System automatycznych powiadomień</p>
            <p>Strona: lotypodskrzydlem.pl | Telefon: 664 594 338</p>
            <p style="margin-top: 10px; font-size: 10px; opacity: 0.8;">
                Kontakt techniczny: przemekb3biznes@gmail.com
            </p>
        </div>
    </div>
</body>
</html>
    `

    // Wysłanie emaila przez Resend API (lub inny serwis email)
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Loty pod Skrzydłem <noreply@lotypodskrzydlem.pl>',
        to: ['kontakt@lotypodskrzydlem.pl'],
        subject: emailSubject,
        html: emailBody,
        reply_to: formData.email
      }),
    })

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text()
      console.error('Błąd wysyłania emaila:', errorData)
      throw new Error(`Błąd serwisu email: ${emailResponse.status}`)
    }

    const emailResult = await emailResponse.json()
    console.log('Email wysłany pomyślnie:', emailResult)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email został wysłany pomyślnie',
        emailId: emailResult.id 
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Błąd w funkcji send-contact-email:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Nieznany błąd serwera' 
      }),
      { 
        status: 400,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})