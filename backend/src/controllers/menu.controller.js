import createError from 'http-errors';
import MenuItem from '../models/MenuItem.js';
import { schemas } from '../utils/validator.js';

export const listMenu = async (_req, res, next) => {
  try {
    // hide placeholder rows from all listings
    const items = await MenuItem.find({ isPlaceholder: { $ne: true } }).lean();
    res.json({ items });
  } catch (e) { next(e); }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const data = schemas.menuItem.parse(req.body);

    // ✅ ensure no one can create a placeholder via API
    if ('isPlaceholder' in data) delete data.isPlaceholder;

    const item = await MenuItem.create(data);
    res.status(201).json({ item });
  } catch (e) { next(e); }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const data = schemas.menuItem.partial().parse(req.body);

    // ✅ never allow toggling placeholder via API
    if ('isPlaceholder' in data) delete data.isPlaceholder;

    // ✅ optional: prevent edits to placeholder documents
    const existing = await MenuItem.findById(req.params.id).lean();
    if (!existing) throw createError(404, 'Not found');
    if (existing.isPlaceholder) throw createError(400, 'Cannot edit placeholder item');

    const item = await MenuItem.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json({ item });
  } catch (e) { next(e); }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) throw createError(404, 'Not found');
    // (Optional) If you want to block deleting placeholders instead:
    // if (item.isPlaceholder) throw createError(400, 'Cannot delete placeholder item');
    res.json({ ok: true });
  } catch (e) { next(e); }
};
