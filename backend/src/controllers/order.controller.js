import createError from 'http-errors';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import { schemas } from '../utils/validator.js';
import { createPaymentIntent } from '../services/payment.service.js';
import { sendWhatsAppMessage } from '../services/whatsapp.service.js';

// Enhanced WhatsApp notification for new orders
const sendNewOrderNotification = async (order, items, menu) => {
  try {
    console.log('🔄 Sending new order notification to admin...');

    const roomNumber = order.contact.address.replace('Room ', '') || 'Unknown';
    const itemsList = items.map(i => {
      const menuItem = menu.find(m => m._id.toString() === i.item.toString());
      return `• ${menuItem?.name || 'Item'} x${i.qty} - ₹${i.priceAtPurchase * i.qty}`;
    }).join('\n');

    const orderTime = new Date(order.createdAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const message = `🏨 *NEW FARMSTAY ORDER*
━━━━━━━━━━━━━━━━━━━━

📋 *Order #${order._id.toString().slice(-6)}*
📅 ${orderTime}

👤 *Guest:* ${order.contact.name}
🏠 *Room:* ${roomNumber}
📞 *Phone:* ${order.contact.phone}

🍽️ *Items Ordered:*
${itemsList}

💰 *Total Amount:* ₹${order.total}
💳 *Payment:* ${order.payment.method === 'cod' ? 'Room Charge' : order.payment.method}

${order.notes ? `📝 *Special Instructions:*\n${order.notes}\n` : ''}━━━━━━━━━━━━━━━━━━━━
⏰ Please acknowledge receipt and prepare the order.

🌾 ${process.env.FARMSTAY_NAME || 'Himkosi Farmstay'} Kitchen`;

    const adminPhone = process.env.WHATSAPP_ADMIN_PHONE || '919876543210';
    console.log(`📱 Sending to admin: ${adminPhone}`);

    await sendWhatsAppMessage({
      to: adminPhone,
      text: message
    });

    console.log('✅ Admin WhatsApp notification sent successfully');
  } catch (e) {
    console.error('❌ Admin WhatsApp notification failed:', e.message);
  }
};

// Enhanced WhatsApp notification for guests
const sendGuestNotification = async (order, status) => {
  try {
    console.log('🔄 Sending guest notification...');
    console.log('Order ID:', order._id);
    console.log('Status:', status);
    console.log('Guest phone:', order.contact?.phone);

    if (!order.contact?.phone) {
      console.log('❌ No phone number for guest, skipping WhatsApp notification');
      return;
    }

    const statusMessages = {
      confirmed: {
        emoji: '✅',
        title: 'ORDER CONFIRMED',
        message: 'Your order has been confirmed! Our kitchen team will start preparing your delicious meal shortly.',
        eta: 'Estimated delivery: 30-45 minutes'
      },
      preparing: {
        emoji: '👨‍🍳',
        title: 'FOOD BEING PREPARED',
        message: 'Your meal is now being prepared with fresh ingredients! Our chefs are working on your order.',
        eta: 'Almost ready - delivery in 20-30 minutes'
      },
      out_for_delivery: {
        emoji: '🚚',
        title: 'OUT FOR DELIVERY',
        message: 'Your order is on the way to your room! Please be available to receive it.',
        eta: 'Arriving in 5-10 minutes'
      },
      delivered: {
        emoji: '🍽️',
        title: 'ORDER DELIVERED',
        message: 'Your order has been delivered! Enjoy your delicious farm-to-table meal.',
        eta: 'Hope you enjoy your meal!'
      },
      cancelled: {
        emoji: '❌',
        title: 'ORDER CANCELLED',
        message: 'We apologize, but your order has been cancelled. Please contact our front desk for assistance.',
        eta: 'Contact: ' + (process.env.FARMSTAY_PHONE || '+91-9876543210')
      }
    };

    const statusInfo = statusMessages[status];
    if (!statusInfo) {
      console.log(`❌ No status message template for: ${status}`);
      return;
    }

    const message = `🌾 *${process.env.FARMSTAY_NAME || 'HIMKOSI FARMSTAY'}*
${statusInfo.emoji} *${statusInfo.title}*

📋 Order #${order._id.toString().slice(-6)}
${statusInfo.message}

🏠 Room: ${order.contact.address || 'N/A'}
👤 Guest: ${order.contact.name}
💰 Total: ₹${order.total}

${statusInfo.eta}

━━━━━━━━━━━━━━━━━━━━
Thank you for choosing ${process.env.FARMSTAY_NAME || 'Himkosi Farmstay'}! 🙏

For any assistance, please contact our front desk.`;

    console.log('📱 Sending message to guest:', order.contact.phone);

    const result = await sendWhatsAppMessage({
      to: order.contact.phone,
      text: message
    });

    if (result) {
      console.log(`✅ Status update sent to guest: ${order.contact.phone}`);
    } else {
      console.log(`❌ Failed to send status update to guest: ${order.contact.phone}`);
    }

  } catch (e) {
    console.error('❌ Guest WhatsApp notification failed:', e.message);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    console.log('=== NEW ORDER RECEIVED ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('User:', req.user?.id || 'Anonymous');

    // Validate the request body
    const body = schemas.order.parse(req.body);
    console.log('✅ Order data validated');

    // Get menu items and validate availability
    const ids = body.items.map(i => i.itemId);
    const menu = await MenuItem.find({ _id: { $in: ids } }).lean();

    if (menu.length === 0) {
      throw createError(400, 'No valid menu items found');
    }

    // Process items
    const items = [];
    for (const orderItem of body.items) {
      const menuItem = menu.find(m => m._id.toString() === orderItem.itemId);

      if (!menuItem) {
        throw createError(400, `Menu item not found: ${orderItem.itemId}`);
      }

      if (!menuItem.available) {
        throw createError(400, `Item "${menuItem.name}" is currently unavailable`);
      }

      items.push({
        item: menuItem._id,
        qty: orderItem.qty,
        priceAtPurchase: menuItem.price
      });
    }

    const total = items.reduce((sum, item) => sum + item.qty * item.priceAtPurchase, 0);
    console.log('📊 Order total calculated:', total);

    // Create order
    const orderData = {
      user: req.user?.id || null,
      items,
      notes: body.notes || '',
      contact: body.contact,
      total,
      status: 'pending',
      payment: {
        method: body.paymentMethod === 'room_charge' ? 'cod' : body.paymentMethod,
        paid: body.paymentMethod === 'room_charge' ? true : false
      }
    };

    const order = await Order.create(orderData);
    console.log('✅ Order created with ID:', order._id);

    // Handle Stripe payment if needed
    let clientSecret = null;
    if (body.paymentMethod === 'stripe') {
      try {
        const intent = await createPaymentIntent(total, {
          orderId: order._id.toString(),
          guestName: body.contact.name,
          room: body.contact.address
        });
        clientSecret = intent.client_secret;
        order.payment.stripePaymentIntentId = intent.id;
        await order.save();
        console.log('Stripe payment intent created');
      } catch (e) {
        console.error('Stripe payment intent failed:', e);
      }
    }

    // *** ADMIN NOTIFICATION ***
    console.log('📱 About to send admin WhatsApp notification...');
    console.log('Admin phone from env:', process.env.WHATSAPP_ADMIN_PHONE);
    console.log('WhatsApp enabled:', process.env.WHATSAPP_ENABLED);

    try {
      await sendNewOrderNotification(order, items, menu);
      console.log('✅ Admin notification attempt completed');
    } catch (e) {
      console.error('❌ Admin notification failed:', e.message);
    }

    // Send confirmation to guest
    console.log('📱 Sending guest confirmation...');
    try {
      const guestMessage = `🌾 *HIMKOSI FARMSTAY*
✅ *ORDER RECEIVED*

📋 Order #${order._id.toString().slice(-6)}
Thank you for your order! We have received it and will process it shortly.

🏠 Room: ${order.contact.address || 'N/A'}
👤 Guest: ${order.contact.name}
💰 Total: ₹${order.total}

⏰ You will receive updates as your order progresses.

━━━━━━━━━━━━━━━━━━━━
Thank you for choosing Himkosi Farmstay! 🙏`;

      await sendWhatsAppMessage({
        to: order.contact.phone,
        text: guestMessage
      });
      console.log('✅ Guest confirmation sent');
    } catch (e) {
      console.error('❌ Guest confirmation failed:', e.message);
    }

    // Return response
    res.status(201).json({
      orderId: order._id,
      total,
      clientSecret,
      message: 'Order placed successfully! You will receive WhatsApp updates.'
    });

  } catch (e) {
    console.error('=== ORDER CREATION ERROR ===');
    console.error('Error:', e.message);
    console.error('Stack:', e.stack);
    console.error('===============================');
    next(e);
  }
};

export const listMyOrders = async (req, res, next) => {
  try {
    const query = req.user?.id ? { user: req.user.id } : { _id: null };
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate('items.item')
      .lean();
    res.json({ orders });
  } catch (e) {
    next(e);
  }
};

// Function to get all orders (for admin)
export const listAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate('items.item')
      .populate('user', 'name email')
      .lean();

    res.json({ orders });
  } catch (e) {
    next(e);
  }
};

// Function to update order status (for admin)
export const updateOrderStatus = async (req, res, next) => {
  try {
    console.log('🔄 Updating order status...');
    console.log('Order ID:', req.params.id);
    console.log('Update data:', req.body);

    const { status, paid } = req.body;

    const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

    if (status && !validStatuses.includes(status)) {
      throw createError(400, 'Invalid status');
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (typeof paid === 'boolean') updateData['payment.paid'] = paid;

    console.log('Updating with:', updateData);

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('items.item');

    if (!order) {
      throw createError(404, 'Order not found');
    }

    console.log('✅ Order updated successfully');
    console.log('New status:', order.status);

    // Send WhatsApp status update to guest
    if (status) {
      console.log(`🔄 Sending status update to guest for order ${order._id}: ${status}`);
      await sendGuestNotification(order, status);
    }

    // Send admin notification for important status changes
    if (status === 'confirmed' || status === 'cancelled') {
      try {
        const adminMessage = `🔄 *ORDER STATUS UPDATE*

📋 Order #${order._id.toString().slice(-6)}
👤 Guest: ${order.contact.name}
🏠 Room: ${order.contact.address || 'N/A'}
💰 Total: ₹${order.total}

Status changed to: *${status.toUpperCase()}*

${status === 'confirmed' ? '✅ Order accepted - Kitchen notified' : '❌ Order cancelled - Guest notified'}

🌾 ${process.env.FARMSTAY_NAME || 'Himkosi Farmstay'}`;

        await sendWhatsAppMessage({
          to: process.env.WHATSAPP_ADMIN_PHONE || '919876543210',
          text: adminMessage
        });
        console.log('✅ Admin notification sent');
      } catch (e) {
        console.warn('Admin status update WhatsApp failed:', e.message);
      }
    }

    res.json({
      order,
      message: `Order status updated to ${status}`
    });
  } catch (e) {
    console.error('❌ Update order status error:', e.message);
    next(e);
  }
};

// Dashboard statistics
export const getDashboardStats = async (req, res, next) => {
  try {
    const [stats] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      orders: stats?.totalOrders || 0,
      revenue: stats?.totalRevenue || 0,
      pending: stats?.pendingOrders || 0,
      completed: stats?.completedOrders || 0,
      cancelled: stats?.cancelledOrders || 0
    });
  } catch (e) {
    next(e);
  }
};

// Test WhatsApp functionality
export const testWhatsApp = async (req, res, next) => {
  try {
    const { phone, message } = req.body;

    if (!phone) {
      throw createError(400, 'Phone number is required');
    }

    const testMessage = message || `🌾 Test message from ${process.env.FARMSTAY_NAME || 'Himkosi Farmstay'}!

This is a test of our WhatsApp notification system.

📅 ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}

If you received this message, our system is working correctly! ✅`;

    const result = await sendWhatsAppMessage({
      to: phone,
      text: testMessage
    });

    res.json({
      success: true,
      result,
      message: 'Test WhatsApp message sent successfully'
    });
  } catch (e) {
    next(e);
  }
};
