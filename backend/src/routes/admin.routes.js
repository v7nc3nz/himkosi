import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';


const r = Router();

// Admin action logging middleware
const logAdminAction = (req, action, details) => {
  const timestamp = new Date().toISOString();
  const adminEmail = req.user?.email || 'Unknown Admin';
  console.log(`🔒 [ADMIN ACTION] ${timestamp} | Admin: ${adminEmail} | Action: ${action} | Details: ${details}`);
};

// ✅ ADD THIS FUNCTION DIRECTLY IN THE FILE:
const sendGuestNotification = async (order, status) => {
  try {
    if (!process.env.WHATSAPP_ENABLED || process.env.WHATSAPP_ENABLED !== 'true') {
      console.log('WhatsApp notifications disabled');
      return;
    }

    const statusMessages = {
      confirmed: `🎉 Order Confirmed! Your order #${order._id?.slice(-6)} has been confirmed and is being prepared at Himkosi Farmstay.`,
      preparing: `👨‍🍳 Order in Progress! Your delicious meal #${order._id?.slice(-6)} is being prepared with care.`,
      out_for_delivery: `🚚 On the Way! Your order #${order._id?.slice(-6)} is out for delivery and will reach you soon.`,
      delivered: `✅ Order Delivered! Thank you for choosing Himkosi Farmstay. We hope you enjoy your meal!`,
      cancelled: `❌ Order Cancelled: Your order #${order._id?.slice(-6)} has been cancelled. Please contact us if you have questions.`
    };

    const message = statusMessages[status];
    if (!message) return;

    // Send WhatsApp notification via WAHA
    const wahaUrl = process.env.WAHA_URL || 'http://localhost:3000';

    const response = await fetch(`${wahaUrl}/api/sessions/default/messages/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chatId: `${order.contact?.phone}@c.us`,
        text: message
      })
    });

    if (response.ok) {
      console.log(`✅ WhatsApp notification sent to ${order.contact?.phone} for order ${order._id?.slice(-6)}`);
    } else {
      console.warn(`⚠️ Failed to send WhatsApp notification: ${response.statusText}`);
    }
  } catch (error) {
    console.error('❌ WhatsApp notification error:', error.message);
  }
};

// Dashboard statistics
r.get('/stats', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'VIEW_DASHBOARD_STATS', 'Accessed admin dashboard statistics');

    const [orderStats] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          confirmedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          preparingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'preparing'] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });

    // Get total menu items
    const totalMenuItems = await MenuItem.countDocuments({});
    const availableItems = await MenuItem.countDocuments({ available: true });

    // Get total users
    const totalUsers = await User.countDocuments({});
    const adminUsers = await User.countDocuments({ role: 'admin' });

    const stats = {
      orders: orderStats?.totalOrders || 0,
      revenue: orderStats?.totalRevenue || 0,
      pending: orderStats?.pendingOrders || 0,
      confirmed: orderStats?.confirmedOrders || 0,
      preparing: orderStats?.preparingOrders || 0,
      delivered: orderStats?.deliveredOrders || 0,
      cancelled: orderStats?.cancelledOrders || 0,
      completed: (orderStats?.deliveredOrders || 0), // For backwards compatibility
      todayOrders,
      totalMenuItems,
      availableItems,
      totalUsers,
      adminUsers,
      lastUpdated: new Date().toISOString()
    };

    res.json(stats);
  } catch (e) {
    console.error('❌ Admin stats error:', e.message);
    next(e);
  }
});

// Get all orders (admin only)
r.get('/orders', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { page = 1, limit = 50, status, startDate, endDate, search } = req.query;

    logAdminAction(req, 'VIEW_ORDERS', `Page: ${page}, Limit: ${limit}, Filters: ${JSON.stringify({ status, startDate, endDate, search })}`);

    let query = {};

    // Status filter
    if (status && status !== 'all') {
      query.status = status;
    }

    // Date range filter
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Search filter (customer name, phone, order ID)
    if (search) {
      query.$or = [
        { 'contact.name': { $regex: search, $options: 'i' } },
        { 'contact.phone': { $regex: search, $options: 'i' } },
        { _id: { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('items.item', 'name price category')
      .populate('user', 'name email')
      .lean();

    const totalOrders = await Order.countDocuments(query);
    const totalPages = Math.ceil(totalOrders / parseInt(limit));

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalOrders,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (e) {
    console.error('❌ Admin orders error:', e.message);
    next(e);
  }
});

// Update order status (admin only)
r.patch('/orders/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status, paid, notes } = req.body;

    logAdminAction(req, 'UPDATE_ORDER_STATUS', `Order ID: ${req.params.id}, New Status: ${status}, Paid: ${paid}, Notes: ${notes}`);

    const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: { message: 'Invalid status' } });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (typeof paid === 'boolean') updateData['payment.paid'] = paid;
    if (notes !== undefined) updateData.adminNotes = notes;

    // Add admin update timestamp and admin info
    updateData.lastUpdated = new Date();
    updateData.updatedBy = req.user.id;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
    .populate('items.item', 'name price')
    .lean();

    if (!order) {
      return res.status(404).json({ error: { message: 'Order not found' } });
    }

    // Send WhatsApp notification to guest if status changed
    if (status) {
      try {
        await sendGuestNotification(order, status);
        logAdminAction(req, 'WHATSAPP_NOTIFICATION_SENT', `Order ID: ${req.params.id}, Status: ${status}`);
      } catch (whatsappError) {
        console.warn('⚠️ WhatsApp notification failed:', whatsappError.message);
      }
    }

    res.json({
      order,
      message: `Order updated successfully${status ? ` to ${status}` : ''}`,
      updatedBy: req.user.name,
      updatedAt: new Date().toISOString()
    });
  } catch (e) {
    console.error('❌ Update order error:', e.message);
    next(e);
  }
});

// Menu Management Routes (Admin Only)
r.get('/menu', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'VIEW_MENU_ITEMS', 'Accessed menu management');

    const items = await MenuItem.find({}).sort({ createdAt: -1 }).lean();
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

r.post('/menu', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, price, description = '', category = 'General', available = true } = req.body;

    logAdminAction(req, 'CREATE_MENU_ITEM', `Item: ${name}, Price: ${price}, Category: ${category}`);

    if (!name || price == null) {
      return res.status(400).json({ error: { message: 'Name and price are required' } });
    }

    const item = await MenuItem.create({ name, price, description, category, available });
    res.status(201).json({ item });
  } catch (e) {
    next(e);
  }
});

r.patch('/menu/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'UPDATE_MENU_ITEM', `Item ID: ${req.params.id}, Updates: ${JSON.stringify(req.body)}`);

    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: { message: 'Item not found' } });

    res.json({ item });
  } catch (e) {
    next(e);
  }
});

r.delete('/menu/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'DELETE_MENU_ITEM', `Item ID: ${req.params.id}`);

    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: { message: 'Item not found' } });

    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});

// WhatsApp Management Routes (Admin Only)
r.get('/whatsapp/status', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'CHECK_WHATSAPP_STATUS', 'Checked WhatsApp connection status');

    if (!process.env.WAHA_URL) {
      return res.json({
        connected: false,
        error: 'WAHA_URL not configured',
        session: null
      });
    }

    const wahaUrl = process.env.WAHA_URL;
    const session = process.env.WHATSAPP_SESSION || 'default';

    try {
      const response = await fetch(`${wahaUrl}/api/sessions/${session}`);
      const sessionData = await response.json();

      res.json({
        connected: sessionData.status === 'WORKING',
        session: sessionData,
        wahaUrl,
        enabled: process.env.WHATSAPP_ENABLED === 'true'
      });
    } catch (fetchError) {
      res.json({
        connected: false,
        error: 'Failed to connect to WAHA service',
        wahaUrl,
        enabled: process.env.WHATSAPP_ENABLED === 'true'
      });
    }
  } catch (e) {
    next(e);
  }
});

r.post('/whatsapp/test', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { phone, message } = req.body;

    logAdminAction(req, 'SEND_TEST_WHATSAPP', `Phone: ${phone}, Message: ${message?.slice(0, 50)}...`);

    if (!phone || !message) {
      return res.status(400).json({ error: { message: 'Phone and message required' } });
    }

    const testOrder = {
      _id: 'TEST123456',
      contact: { phone, name: 'Test Customer' },
      total: 250
    };

    await sendGuestNotification(testOrder, 'confirmed');

    res.json({
      success: true,
      message: 'Test WhatsApp message sent successfully'
    });
  } catch (e) {
    res.status(500).json({
      success: false,
      error: e.message
    });
  }
});

// User management (admin only)
r.get('/users', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    logAdminAction(req, 'VIEW_USERS', 'Accessed user management');

    const users = await User.find({}, '-password')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ users });
  } catch (e) {
    next(e);
  }
});

r.patch('/users/:id/role', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { role } = req.body;

    logAdminAction(req, 'UPDATE_USER_ROLE', `User ID: ${req.params.id}, New Role: ${role}`);

    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ error: { message: 'Invalid role' } });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    res.json({
      user,
      message: `User role updated to ${role}`,
      updatedBy: req.user.name
    });
  } catch (e) {
    next(e);
  }
});

export default r;
