import Order from '../models/Order.js';

export const stripeWebhook = async (req, res) => {
  // For demo: trust event (use signature verify in prod)
  const event = req.body;
  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, { 'payment.paid': true, status: 'confirmed' });
    }
  }
  res.json({ received: true });
};