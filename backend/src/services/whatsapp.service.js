import fetch from 'node-fetch';

const WAHA_URL = process.env.WAHA_URL || 'http://127.0.0.1:3000';
const SESSION = process.env.WHATSAPP_SESSION || 'default';
const WHATSAPP_ENABLED = process.env.WHATSAPP_ENABLED === 'true';

export const sendWhatsAppMessage = async ({ to, text }) => {
  if (!WHATSAPP_ENABLED) {
    console.log('WhatsApp disabled, would send:', { to, text });
    return;
  }

  try {
    // Clean phone number - remove spaces, dashes, plus signs
    let cleanPhone = to.replace(/[\s\-\+]/g, '');
    
    // Add country code if not present (assuming India +91)
    if (!cleanPhone.startsWith('91') && cleanPhone.length === 10) {
      cleanPhone = '91' + cleanPhone;
    }
    
    // Add @c.us suffix for WhatsApp format
    const whatsappPhone = cleanPhone + '@c.us';

    const response = await fetch(`${WAHA_URL}/api/sendText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session: SESSION,
        chatId: whatsappPhone,
        text: text
      }),
      timeout: 10000 // 10 second timeout
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(`WAHA API error: ${response.status} - ${JSON.stringify(data)}`);
    }

    console.log('✅ WhatsApp message sent successfully:', {
      to: whatsappPhone,
      messageId: data.id
    });

    return data;
  } catch (error) {
    console.error('❌ WhatsApp message failed:', {
      to,
      error: error.message,
      stack: error.stack
    });
    
    // Don't throw error - we don't want order placement to fail if WhatsApp fails
    return null;
  }
};

export const getWhatsAppStatus = async () => {
  if (!WHATSAPP_ENABLED) {
    return { status: 'disabled' };
  }

  try {
    const response = await fetch(`${WAHA_URL}/api/sessions/${SESSION}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('WhatsApp status check failed:', error);
    return { status: 'error', error: error.message };
  }
};

export const startWhatsAppSession = async () => {
  if (!WHATSAPP_ENABLED) {
    return { message: 'WhatsApp is disabled' };
  }

  try {
    const response = await fetch(`${WAHA_URL}/api/sessions/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: SESSION,
        config: {
          webhooks: [{
            url: process.env.WHATSAPP_HOOK_URL || 'http://localhost:8080/api/webhooks/whatsapp',
            events: ['message']
          }]
        }
      })
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to start WhatsApp session:', error);
    return { error: error.message };
  }
};
