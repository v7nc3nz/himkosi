import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function MenuManagement() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    available: true
  });
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    editingCategory: null,
    newName: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [menuRes, categoryRes] = await Promise.all([
        api.get('/menu'),
        api.get('/categories')
      ]);
      setMenuItems(menuRes.data.items);
      setCategories(categoryRes.data.categories.map(name => ({ name })));
    } catch (e) {
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      available: true
    });
    setShowAddForm(false);
    setEditingItem(null);
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      name: '',
      editingCategory: null,
      newName: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.category) {
      alert('Please fill in all required fields');
      return;
    }

    const itemData = {
      ...formData,
      price: parseFloat(formData.price)
    };

    try {
      if (editingItem) {
        await api.patch(`/menu/${editingItem._id}`, itemData);
        alert('Menu item updated successfully!');
      } else {
        await api.post('/menu', itemData);
        alert('Menu item added successfully!');
      }

      resetForm();
      loadData();
    } catch (e) {
      alert('Failed to save menu item: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category: item.category,
      available: item.available
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) return;

    try {
      await api.delete(`/menu/${item._id}`);
      alert('Menu item deleted successfully!');
      loadData();
    } catch (e) {
      alert('Failed to delete menu item');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.patch(`/menu/${item._id}`, { available: !item.available });
      loadData();
    } catch (e) {
      alert('Failed to update availability');
    }
  };

  // Category Management Functions
  const createCategory = async () => {
    if (!categoryForm.name.trim()) {
      alert('Please enter a category name');
      return;
    }

    try {
      await api.post('/categories', { name: categoryForm.name.trim() });
      alert('Category created successfully!');
      resetCategoryForm();
      loadData();
    } catch (e) {
      alert('Failed to create category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const deleteCategory = async (categoryName) => {
    const category = categories.find(c => c.name === categoryName);

    if (category.itemCount > 1) {
      alert(`Cannot delete category "${categoryName}" because it contains ${category.itemCount} menu items. Please move or delete the items first.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete the category "${categoryName}"?`)) return;

    try {
      await api.delete(`/categories/${encodeURIComponent(categoryName)}`);
      alert('Category deleted successfully!');
      loadData();
    } catch (e) {
      alert('Failed to delete category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const renameCategory = async (oldName) => {
    const newName = categoryForm.newName.trim();
    if (!newName) {
      alert('Please enter a new category name');
      return;
    }

    try {
      await api.patch(`/categories/${encodeURIComponent(oldName)}`, { newName });
      alert(`Category renamed to "${newName}" successfully!`);
      resetCategoryForm();
      loadData();
    } catch (e) {
      alert('Failed to rename category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2>🍽️ Menu Management</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setShowCategoryManager(!showCategoryManager)}
            style={{
              padding: '0.75rem 1.5rem',
              background: showCategoryManager ? '#dc3545' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            {showCategoryManager ? 'Close Categories' : '🗂️ Manage Categories'}
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{
              padding: '0.75rem 1.5rem',
              background: showAddForm ? '#dc3545' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            {showAddForm ? 'Cancel' : '+ Add New Item'}
          </button>
        </div>
      </div>

      {/* Category Management Section */}
      {showCategoryManager && (
        <div style={{
          background: '#f8f9fa',
          padding: '2rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ marginBottom: '1.5rem', color: '#007bff' }}>🗂️ Category Management</h3>

          {/* Add New Category */}
          <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Create New Category
              </label>
              <input
                type="text"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
                placeholder="e.g., Appetizers, Main Course, Desserts"
              />
            </div>
            <button
              onClick={createCategory}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1rem',
                whiteSpace: 'nowrap'
              }}
            >
              Create Category
            </button>
          </div>

          {/* Existing Categories */}
          <div>
            <h4 style={{ marginBottom: '1rem' }}>Existing Categories</h4>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {categories.map(category => (
                <div key={category.name} style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <strong>{category.name}</strong>
                    <span style={{ marginLeft: '1rem', color: '#666', fontSize: '0.9rem' }}>
                      ({category.itemCount} item{category.itemCount !== 1 ? 's' : ''})
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {categoryForm.editingCategory === category.name ? (
                      <>
                        <input
                          type="text"
                          value={categoryForm.newName}
                          onChange={(e) => setCategoryForm({...categoryForm, newName: e.target.value})}
                          style={{
                            padding: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '0.9rem'
                          }}
                          placeholder="New category name"
                        />
                        <button
                          onClick={() => renameCategory(category.name)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          Save
                        </button>
                        <button
                          onClick={resetCategoryForm}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setCategoryForm({
                            ...categoryForm,
                            editingCategory: category.name,
                            newName: category.name
                          })}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#ffc107',
                            color: '#000',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          Rename
                        </button>

                        <button
                          onClick={() => deleteCategory(category.name)}
                          disabled={category.itemCount > 1}
                          style={{
                            padding: '0.5rem 1rem',
                            background: category.itemCount > 1 ? '#ccc' : '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: category.itemCount > 1 ? 'not-allowed' : 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {categories.length === 0 && (
              <p style={{ color: '#666', fontStyle: 'italic' }}>
                No categories yet. Create your first category to organize your menu items.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit Item Form */}
      {showAddForm && (
        <div style={{
          background: '#f8f9fa',
          padding: '2rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          border: '1px solid #ddd'
        }}>
          <h3>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Item Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="e.g., Aloo Paratha"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Price (₹) *
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                  placeholder="100"
                  min="0"
                  step="1"
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
                required
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.name} value={cat.name}>{cat.name}</option>
                ))}
              </select>
              <small style={{ color: '#666', fontSize: '0.9rem' }}>
                Don't see your category? Use "Manage Categories" to create new ones.
              </small>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Brief description of the dish..."
              />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={formData.available}
                  onChange={(e) => setFormData({...formData, available: e.target.checked})}
                />
                <span>Available for ordering</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="submit"
                style={{
                  padding: '0.75rem 2rem',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                {editingItem ? 'Update Item' : 'Add Item'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '0.75rem 2rem',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Menu Items List */}
      <div>
        {categories.map(category => {
          const categoryItems = menuItems.filter(item => item.category === category.name);

          if (categoryItems.length === 0) return null;

          return (
            <div key={category.name} style={{ marginBottom: '3rem' }}>
              <h3 style={{
                color: '#007bff',
                borderBottom: '2px solid #007bff',
                paddingBottom: '0.5rem',
                marginBottom: '1rem'
              }}>
                {category.name} ({categoryItems.length} items)
              </h3>

              <div style={{ display: 'grid', gap: '1rem' }}>
                {categoryItems.map(item => (
                  <div key={item._id} style={{
                    background: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    border: `2px solid ${item.available ? '#28a745' : '#dc3545'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <h4 style={{ margin: 0, color: '#333' }}>{item.name}</h4>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          background: item.available ? '#28a745' : '#dc3545',
                          color: 'white'
                        }}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                      {item.description && (
                        <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                          {item.description}
                        </p>
                      )}
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#007bff', fontSize: '1.2rem' }}>
                        ₹{item.price}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        onClick={() => toggleAvailability(item)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: item.available ? '#ffc107' : '#28a745',
                          color: item.available ? '#000' : 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9rem'
                        }}
                      >
                        {item.available ? 'Mark Unavailable' : 'Mark Available'}
                      </button>

                      <button
                        onClick={() => handleEdit(item)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#007bff',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9rem'
                        }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.9rem'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {menuItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
            No menu items yet. Create a category and add your first item to get started!
          </div>
        )}
      </div>
    </div>
  );
}
