import { Router } from 'express';
import { createMenuItem, deleteMenuItem, listMenu, updateMenuItem } from '../controllers/menu.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const r = Router();
r.get('/', listMenu);
r.post('/', requireAuth, requireAdmin, createMenuItem);
r.patch('/:id', requireAuth, requireAdmin, updateMenuItem);
r.delete('/:id', requireAuth, requireAdmin, deleteMenuItem);
export default r;