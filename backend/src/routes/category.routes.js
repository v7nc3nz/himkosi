import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const r = Router();

// In-memory categories storage (replace with your actual database model)
let categories = ['Appetizers', 'Main Course', 'Desserts', 'Beverages', 'General'];

// Get all categories
r.get('/', async (req, res, next) => {
  try {
    res.json({ categories });
  } catch (e) {
    next(e);
  }
});

// Create new category
r.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: { message: 'Category name is required' } });
    }

    const trimmedName = name.trim();

    // Check if category already exists
    if (categories.includes(trimmedName)) {
      return res.status(400).json({ error: { message: 'Category already exists' } });
    }

    // Add new category
    categories.push(trimmedName);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: { name: trimmedName }
    });
  } catch (e) {
    next(e);
  }
});

// Rename category (PATCH /categories/rename)
r.patch('/rename', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { oldName, newName } = req.body;

    if (!oldName || !newName) {
      return res.status(400).json({
        error: { message: 'Both oldName and newName are required' }
      });
    }

    const trimmedOldName = oldName.trim();
    const trimmedNewName = newName.trim();

    // Find the category to rename
    const categoryIndex = categories.findIndex(cat => cat === trimmedOldName);

    if (categoryIndex === -1) {
      return res.status(404).json({
        error: { message: `Category "${trimmedOldName}" not found` }
      });
    }

    // Check if new name already exists
    if (categories.includes(trimmedNewName)) {
      return res.status(400).json({
        error: { message: `Category "${trimmedNewName}" already exists` }
      });
    }

    // Rename the category
    categories[categoryIndex] = trimmedNewName;

    res.json({
      success: true,
      message: `Category renamed from "${trimmedOldName}" to "${trimmedNewName}" successfully`,
      oldName: trimmedOldName,
      newName: trimmedNewName
    });
  } catch (e) {
    next(e);
  }
});

// Delete category
r.delete('/:categoryName', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const categoryName = decodeURIComponent(req.params.categoryName);
    const force = req.query.force === 'true';

    const categoryIndex = categories.findIndex(cat => cat === categoryName);

    if (categoryIndex === -1) {
      return res.status(404).json({
        error: { message: `Category "${categoryName}" not found` }
      });
    }

    // If force delete, move items to "General" category
    if (force) {
      // Add "General" category if it doesn't exist
      if (!categories.includes('General')) {
        categories.push('General');
      }
    }

    // Remove the category
    categories.splice(categoryIndex, 1);

    res.json({
      success: true,
      message: force
        ? `Category "${categoryName}" deleted and items moved to "General" category`
        : `Category "${categoryName}" deleted successfully`
    });
  } catch (e) {
    next(e);
  }
});

export default r;
