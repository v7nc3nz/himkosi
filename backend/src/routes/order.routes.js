import { Router } from 'express';
import { createOrder, listMyOrders } from '../controllers/order.controller.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();

// Allow anonymous orders for resort guests (no login required)
r.post('/', createOrder);

// Only authenticated users can view their order history
r.get('/me', requireAuth, listMyOrders);

export default r;
