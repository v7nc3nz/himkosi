import Order from '../models/Order.js';

export const dashboard = async (_req, res, next) => {
  try {
    const [stats] = await Order.aggregate([
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: '$total' } } }
    ]);
    res.json({ orders: stats?.orders || 0, revenue: stats?.revenue || 0 });
  } catch (e) { next(e); }
};

export const listOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).populate('items.item').lean();
    res.json({ orders });
  } catch (e) { next(e); }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paid } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status, 'payment.paid': paid }, { new: true });
    res.json({ order });
  } catch (e) { next(e); }
};