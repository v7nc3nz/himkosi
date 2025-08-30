import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { getWhatsAppStatus, startWhatsAppSession, sendWhatsAppMessage } from '../services/whatsapp.service.js';

const r = Router();

// Get WhatsApp status (admin only)
r.get('/status', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const status = await getWhatsAppStatus();
    res.json(status);
  } catch (e) {
    next(e);
  }
});

// Start WhatsApp session (admin only)
r.post('/start', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await startWhatsAppSession();
    res.json(result);
  } catch (e) {
    next(e);
  }
});

// Test WhatsApp message (admin only)
r.post('/test', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: 'Phone and message are required' });
    }

    const result = await sendWhatsAppMessage({
      to: phone,
      text: message || 'Test message from Himkosi Farmstay ordering system! 🌾'
    });

    res.json({
      success: true,
      result,
      message: 'Test message sent successfully'
    });
  } catch (e) {
    next(e);
  }
});

// Webhook endpoint for receiving WhatsApp messages
r.post('/webhook', async (req, res) => {
  try {
    console.log('WhatsApp webhook received:', req.body);

    // Process incoming messages here if needed
    // For now, just acknowledge receipt
    res.json({ success: true });
  } catch (e) {
    console.error('WhatsApp webhook error:', e);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default r;
