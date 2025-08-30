import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  qty: { type: Number, required: true, min: 1 },
  priceAtPurchase: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [orderItemSchema],
  notes: { type: String },
  contact: {
    name: String, phone: String, address: String
  },
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending','confirmed','preparing','out_for_delivery','delivered','cancelled'], default: 'pending' },
  payment: {
    method: { type: String, enum: ['cod','stripe'], default: 'cod' },
    stripePaymentIntentId: String,
    paid: { type: Boolean, default: false }
  }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);