import MenuItem from '../models/MenuItem.js';
import createError from 'http-errors';

// Get all unique categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await MenuItem.distinct('category');

    // Get category stats (item count for each category)
    const categoryStats = await Promise.all(
      categories.map(async (category) => {
        const count = await MenuItem.countDocuments({ category });
        return { name: category, itemCount: count };
      })
    );

    res.json({ categories: categoryStats });
  } catch (e) {
    next(e);
  }
};

// Create a new category by adding a placeholder item
export const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      throw createError(400, 'Category name must be at least 2 characters long');
    }

    const categoryName = name.trim();

    // Check if category already exists
    const existingCategory = await MenuItem.findOne({ category: categoryName });
    if (existingCategory) {
      throw createError(409, 'Category already exists');
    }

    // Create a placeholder item for the category
    // This will be removed when real items are added or can be deleted
    await MenuItem.create({
      name: `${categoryName} - Add your first item`,
      description: 'This is a placeholder. Add your first menu item to this category.',
      price: 0,
      category: categoryName,
      available: false // Not available for ordering
    });

    res.status(201).json({
      message: `Category "${categoryName}" created successfully`,
      category: categoryName
    });
  } catch (e) {
    next(e);
  }
};

// Delete a category (only if no items exist)
export const deleteCategory = async (req, res, next) => {
  try {
    const { name } = req.params;

    // Check if category has any items
    const itemCount = await MenuItem.countDocuments({ category: name });

    if (itemCount === 0) {
      throw createError(404, 'Category not found');
    }

    // If only placeholder items exist, allow deletion
    const realItems = await MenuItem.countDocuments({
      category: name,
      price: { $gt: 0 },
      available: true
    });

    if (realItems > 0) {
      throw createError(400, `Cannot delete category "${name}" because it contains ${realItems} menu items. Please move or delete the items first.`);
    }

    // Delete all items in this category (placeholders)
    await MenuItem.deleteMany({ category: name });

    res.json({
      message: `Category "${name}" deleted successfully`
    });
  } catch (e) {
    next(e);
  }
};

// Rename a category
export const renameCategory = async (req, res, next) => {
  try {
    const { oldName } = req.params;
    const { newName } = req.body;

    if (!newName || newName.trim().length < 2) {
      throw createError(400, 'New category name must be at least 2 characters long');
    }

    const newCategoryName = newName.trim();

    // Check if new category name already exists
    const existingCategory = await MenuItem.findOne({ category: newCategoryName });
    if (existingCategory) {
      throw createError(409, 'Category with new name already exists');
    }

    // Update all items in the old category
    const result = await MenuItem.updateMany(
      { category: oldName },
      { category: newCategoryName }
    );

    if (result.modifiedCount === 0) {
      throw createError(404, 'Category not found');
    }

    res.json({
      message: `Category renamed from "${oldName}" to "${newCategoryName}"`,
      modifiedCount: result.modifiedCount
    });
  } catch (e) {
    next(e);
  }
};
