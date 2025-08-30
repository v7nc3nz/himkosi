import { Router } from 'express';
import { stripeWebhook } from '../controllers/webhook.controller.js';

const r = Router();
r.post('/stripe', stripeWebhook);
export default r;