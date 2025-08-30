import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import api from '../services/api';
import { OrderActions, ExportActions } from '../components/admin/OrderActions';

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({});
  const [whatsappStatus, setWhatsappStatus] = useState({});
  const [loading, setLoading] = useState(true);

  // Admin role verification
  if (authLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  // Load all admin data
  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersRes, menuRes, categoriesRes, statsRes] = await Promise.all([
        api.get('/admin/orders'),
        api.get('/admin/menu').catch(() => ({ data: { items: [] } })),
        api.get('/categories').catch(() => ({ data: { categories: [] } })),
        api.get('/admin/stats').catch(() => ({ data: {} }))
      ]);

      setOrders(ordersRes.data.orders || []);
      setMenuItems(menuRes.data.items || []);

      // Process categories with item counts
      const categoryNames = categoriesRes.data.categories || [];
      const categoriesWithCount = categoryNames.map(name => ({
        name,
        itemCount: (menuRes.data.items || []).filter(item => item.category === name).length
      }));
      setCategories(categoriesWithCount);

      setStats(statsRes.data || {});

      // Check WhatsApp status
      try {
        const whatsappRes = await api.get('/admin/whatsapp/status');
        setWhatsappStatus(whatsappRes.data);
      } catch (e) {
        setWhatsappStatus({ connected: false, error: 'Service unavailable' });
      }
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.patch(`/admin/orders/${orderId}`, { status: newStatus });
      alert(`Order status updated to ${newStatus}`);
      loadData();
    } catch (e) {
      alert('Failed to update order status');
    }
  };

  const testWhatsApp = async () => {
    const phone = prompt('Enter phone number (with country code):');
    if (!phone) return;

    try {
      await api.post('/admin/whatsapp/test', {
        phone,
        message: 'Test message from Himkosi Farmstay Admin'
      });
      alert('Test WhatsApp message sent successfully!');
    } catch (e) {
      alert('Failed to send test message: ' + e.response?.data?.error || e.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Updated tab navigation (removed users)
  const tabs = [
    { id: 'dashboard', name: '📊 Dashboard', icon: '📊' },
    { id: 'orders', name: '🧾 Order Management', icon: '🧾' },
    { id: 'menu', name: '🍽️ Menu & Categories', icon: '🍽️' },
    { id: 'whatsapp', name: '📱 WhatsApp', icon: '📱' },
    { id: 'analytics', name: '📈 Analytics', icon: '📈' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab stats={stats} />;
      case 'orders':
        return <OrdersTab orders={orders} loading={loading} onStatusUpdate={handleStatusUpdate} />;
      case 'menu':
        return <MenuTab menuItems={menuItems} categories={categories} onReload={loadData} />;
      case 'whatsapp':
        return <WhatsAppTab status={whatsappStatus} onTest={testWhatsApp} />;
      case 'analytics':
        return <AnalyticsTab stats={stats} orders={orders} />;
      default:
        return <DashboardTab stats={stats} />;
    }
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        padding: '1rem',
        background: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #ddd'
      }}>
        <h1 style={{ margin: 0, color: '#007bff' }}>🏨 Himkosi Farmstay - Admin Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Welcome, <strong>{user.name}</strong></span>
          <span style={{
            padding: '0.25rem 0.5rem',
            background: '#007bff',
            color: 'white',
            borderRadius: '4px',
            fontSize: '0.8rem'
          }}>
            {user.role.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '2rem',
        overflowX: 'auto',
        padding: '0.5rem',
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #ddd'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.5rem',
              background: activeTab === tab.id ? '#007bff' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#666',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: activeTab === tab.id ? 'bold' : 'normal',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #ddd',
        minHeight: '500px'
      }}>
        {renderTabContent()}
      </div>
    </div>
  );
}

// Dashboard Tab Component
const DashboardTab = ({ stats }) => (
  <div style={{ padding: '2rem' }}>
    <h2 style={{ marginBottom: '2rem', color: '#007bff' }}>📊 Dashboard Overview</h2>

    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
      marginBottom: '3rem'
    }}>
      <StatCard title="Total Orders" value={stats.orders || 0} color="#007bff" icon="🧾" />
      <StatCard title="Total Revenue" value={`₹${stats.revenue || 0}`} color="#28a745" icon="💰" />
      <StatCard title="Pending Orders" value={stats.pending || 0} color="#ffc107" icon="⏳" />
      <StatCard title="Completed Orders" value={stats.delivered || 0} color="#28a745" icon="✅" />
      <StatCard title="Today's Orders" value={stats.todayOrders || 0} color="#17a2b8" icon="📅" />
      <StatCard title="Menu Items" value={stats.totalMenuItems || 0} color="#6f42c1" icon="🍽️" />
    </div>

    <div style={{
      background: '#f8f9fa',
      padding: '1.5rem',
      borderRadius: '8px',
      border: '1px solid #ddd'
    }}>
      <h3 style={{ marginBottom: '1rem', color: '#007bff' }}>🎯 Quick Actions</h3>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <QuickActionButton text="View All Orders" color="#007bff" />
        <QuickActionButton text="Add Menu Item" color="#28a745" />
        <QuickActionButton text="Check WhatsApp" color="#25d366" />
        <QuickActionButton text="Export Data" color="#17a2b8" />
      </div>
    </div>
  </div>
);

// Orders Tab Component with Conditional Filters
const OrdersTab = ({ orders, loading, onStatusUpdate }) => {
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const [showFilters, setShowFilters] = useState(false); // Conditional display
  const [filters, setFilters] = useState({
    status: 'all',
    startDate: '',
    endDate: '',
    search: ''
  });

  // Apply filters whenever orders or filters change
  useEffect(() => {
    let filtered = [...orders];

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    // Date range filter
    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);

      filtered = filtered.filter(order => {
        const orderDate = new Date(order.createdAt);
        return orderDate >= start && orderDate <= end;
      });
    }

    // Search filter
    if (filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(order =>
        order._id?.toLowerCase().includes(searchTerm) ||
        order.contact?.name?.toLowerCase().includes(searchTerm) ||
        order.contact?.phone?.includes(searchTerm)
      );
    }

    setFilteredOrders(filtered);
  }, [orders, filters]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: 'all',
      startDate: '',
      endDate: '',
      search: ''
    });
  };

  const applyQuickFilter = (range) => {
    const today = new Date();
    let dateRange = { startDate: '', endDate: '' };

    switch (range) {
      case 'today':
        dateRange = {
          startDate: today.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        dateRange = {
          startDate: yesterday.toISOString().split('T')[0],
          endDate: yesterday.toISOString().split('T')[0]
        };
        break;
      case 'last7days':
        const last7 = new Date(today);
        last7.setDate(last7.getDate() - 6);
        dateRange = {
          startDate: last7.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
        break;
      case 'last30days':
        const last30 = new Date(today);
        last30.setDate(last30.getDate() - 29);
        dateRange = {
          startDate: last30.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        };
        break;
    }

    setFilters(prev => ({
      ...prev,
      ...dateRange
    }));
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0, color: '#007bff' }}>🧾 Order Management</h2>

        {/* Custom Filter Toggle Button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          style={{
            padding: '0.75rem 1.5rem',
            background: showFilters ? '#dc3545' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          🔍 {showFilters ? 'Hide Filters' : 'Custom Filters'}
        </button>
      </div>

      {/* Conditional Filters Section - Only show when showFilters is true */}
      {showFilters && (
        <div style={{
          background: '#f8f9fa',
          padding: '1.5rem',
          borderRadius: '8px',
          border: '1px solid #ddd',
          marginBottom: '2rem'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#007bff' }}>📅 Filters & Search</h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                📅 Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                📅 End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                🔍 Status Filter
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                🔍 Search Orders
              </label>
              <input
                type="text"
                placeholder="Search by ID, name, phone..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              ⚡ Quick Date Filters
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <QuickFilterButton text="Today" onClick={() => applyQuickFilter('today')} />
              <QuickFilterButton text="Yesterday" onClick={() => applyQuickFilter('yesterday')} />
              <QuickFilterButton text="Last 7 Days" onClick={() => applyQuickFilter('last7days')} />
              <QuickFilterButton text="Last 30 Days" onClick={() => applyQuickFilter('last30days')} />
              <button
                onClick={clearFilters}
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
                ❌ Clear All
              </button>
            </div>
          </div>

          <div style={{
            background: '#e7f3ff',
            padding: '0.75rem',
            borderRadius: '4px',
            border: '1px solid #b3d9ff'
          }}>
            <strong>📊 Filter Results:</strong> Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </div>
      )}

      <ExportActions orders={filteredOrders} loading={loading} />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <h3>{orders.length === 0 ? 'No Orders Yet' : 'No Orders Match Your Filters'}</h3>
          <p>
            {orders.length === 0
              ? 'Orders will appear here once customers start placing them.'
              : 'Try adjusting your filters or clearing them to see more results.'
            }
          </p>
        </div>
      ) : (
        <OrdersTable orders={filteredOrders} onStatusUpdate={onStatusUpdate} />
      )}
    </div>
  );
};

// Menu Tab with Merged Category Management
const MenuTab = ({ menuItems, categories, onReload }) => {
  const [activeSection, setActiveSection] = useState('menu'); // 'menu' or 'categories'
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    available: true
  });

  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    newName: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      description: '',
      category: '',
      available: true
    });
    setShowAddForm(false);
    setEditingItem(null);
  };

  const resetCategoryForm = () => {
    setCategoryFormData({
      name: '',
      newName: ''
    });
    setShowCategoryForm(false);
    setEditingCategory(null);
  };

  // Menu Item Functions
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.category) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const itemData = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (editingItem) {
        await api.patch(`/admin/menu/${editingItem._id}`, itemData);
        alert('Menu item updated successfully!');
      } else {
        await api.post('/admin/menu', itemData);
        alert('Menu item added successfully!');
      }

      resetForm();
      onReload();
    } catch (e) {
      alert('Failed to save menu item: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      price: item.price.toString(),
      description: item.description || '',
      category: item.category,
      available: item.available
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) return;

    try {
      await api.delete(`/admin/menu/${item._id}`);
      alert('Menu item deleted successfully!');
      onReload();
    } catch (e) {
      alert('Failed to delete menu item');
    }
  };

  // Category Functions
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    if (!categoryFormData.name.trim()) {
      alert('Please enter a category name');
      return;
    }

    try {
      await api.post('/categories', { name: categoryFormData.name.trim() });
      alert('Category created successfully!');
      resetCategoryForm();
      onReload();
    } catch (e) {
      alert('Failed to create category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();

    if (!categoryFormData.newName.trim()) {
      alert('Please enter a new category name');
      return;
    }

    try {
      await api.patch('/categories/rename', {
        oldName: editingCategory,
        newName: categoryFormData.newName.trim()
      });
      alert(`Category renamed to "${categoryFormData.newName}" successfully!`);
      resetCategoryForm();
      onReload();
    } catch (e) {
      alert('Failed to rename category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const handleCategoryDelete = async (categoryName) => {
    const category = categories.find(c => c.name === categoryName);

    if (category.itemCount > 0) {
      const forceDelete = confirm(
        `Category "${categoryName}" contains ${category.itemCount} menu items. ` +
        `Do you want to move all items to "General" category and delete "${categoryName}"?`
      );

      if (forceDelete) {
        try {
          await api.delete(`/categories/${encodeURIComponent(categoryName)}?force=true`);
          alert('Category deleted and menu items moved to "General" category!');
          onReload();
        } catch (e) {
          alert('Failed to delete category: ' + (e.response?.data?.error?.message || e.message));
        }
      }
      return;
    }

    if (!confirm(`Are you sure you want to delete the category "${categoryName}"?`)) return;

    try {
      await api.delete(`/categories/${encodeURIComponent(categoryName)}`);
      alert('Category deleted successfully!');
      onReload();
    } catch (e) {
      alert('Failed to delete category: ' + (e.response?.data?.error?.message || e.message));
    }
  };

  const startCategoryEdit = (categoryName) => {
    setEditingCategory(categoryName);
    setCategoryFormData({ ...categoryFormData, newName: categoryName });
  };

  return (
    <div style={{ padding: '2rem' }}>
      {/* Section Header with Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0, color: '#007bff' }}>🍽️ Menu & Categories Management</h2>

        {/* Section Toggle */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveSection('menu')}
            style={{
              padding: '0.5rem 1rem',
              background: activeSection === 'menu' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🍽️ Menu Items
          </button>
          <button
            onClick={() => setActiveSection('categories')}
            style={{
              padding: '0.5rem 1rem',
              background: activeSection === 'categories' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🗂️ Categories
          </button>
        </div>
      </div>

      {/* Menu Items Section */}
      {activeSection === 'menu' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ margin: 0 }}>Menu Items ({menuItems.length})</h3>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                padding: '0.75rem 1.5rem',
                background: showAddForm ? '#dc3545' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {showAddForm ? 'Cancel' : '+ Add Menu Item'}
            </button>
          </div>

          {/* Add/Edit Menu Item Form */}
          {showAddForm && (
            <div style={{
              background: '#f8f9fa',
              padding: '2rem',
              borderRadius: '8px',
              border: '1px solid #ddd',
              marginBottom: '2rem'
            }}>
              <h4>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h4>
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
                        borderRadius: '4px'
                      }}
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
                        borderRadius: '4px'
                      }}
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
                      borderRadius: '4px'
                    }}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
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
                      minHeight: '80px'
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
                      cursor: 'pointer'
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
                      cursor: 'pointer'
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
                  <h4 style={{
                    color: '#007bff',
                    borderBottom: '2px solid #007bff',
                    paddingBottom: '0.5rem',
                    marginBottom: '1rem'
                  }}>
                    {category.name} ({categoryItems.length} items)
                  </h4>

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
                            <h5 style={{ margin: 0 }}>{item.name}</h5>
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
                            onClick={() => handleEdit(item)}
                            style={{
                              padding: '0.5rem 1rem',
                              background: '#007bff',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer'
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
                              cursor: 'pointer'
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
        </>
      )}

      {/* Categories Section */}
      {activeSection === 'categories' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ margin: 0 }}>Categories ({categories.length})</h3>
            <button
              onClick={() => setShowCategoryForm(!showCategoryForm)}
              style={{
                padding: '0.75rem 1.5rem',
                background: showCategoryForm ? '#dc3545' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {showCategoryForm ? 'Cancel' : '+ Add Category'}
            </button>
          </div>

          {/* Add Category Form */}
          {showCategoryForm && (
            <div style={{
              background: '#f8f9fa',
              padding: '2rem',
              borderRadius: '8px',
              border: '1px solid #ddd',
              marginBottom: '2rem'
            }}>
              <h4>Add New Category</h4>
              <form onSubmit={handleCategorySubmit}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                      Category Name
                    </label>
                    <input
                      type="text"
                      value={categoryFormData.name}
                      onChange={(e) => setCategoryFormData({...categoryFormData, name: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                      placeholder="e.g., Appetizers, Main Course, Desserts"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Create Category
                  </button>
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Categories List */}
          <div>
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
                      ({category.itemCount || 0} item{category.itemCount !== 1 ? 's' : ''})
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {editingCategory === category.name ? (
                      <form onSubmit={handleRenameSubmit} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          value={categoryFormData.newName}
                          onChange={(e) => setCategoryFormData({...categoryFormData, newName: e.target.value})}
                          style={{
                            padding: '0.5rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            minWidth: '150px'
                          }}
                          placeholder="New category name"
                          required
                          autoFocus
                        />
                        <button
                          type="submit"
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={resetCategoryForm}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          onClick={() => startCategoryEdit(category.name)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#ffc107',
                            color: '#000',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Rename
                        </button>

                        <button
                          onClick={() => handleCategoryDelete(category.name)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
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
              <div style={{
                textAlign: 'center',
                padding: '2rem',
                color: '#666',
                fontStyle: 'italic',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}>
                No categories yet. Create your first category to organize your menu items.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// WhatsApp Tab Component
const WhatsAppTab = ({ status, onTest }) => (
  <div style={{ padding: '2rem' }}>
    <h2 style={{ marginBottom: '2rem', color: '#007bff' }}>📱 WhatsApp Integration</h2>

    <div style={{
      display: 'grid',
      gap: '2rem',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))'
    }}>
      <div style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h3 style={{ marginBottom: '1rem', color: '#25d366' }}>Connection Status</h3>
        <div style={{
          padding: '1rem',
          background: status.connected ? '#d4edda' : '#f8d7da',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <strong>{status.connected ? '✅ Connected' : '❌ Disconnected'}</strong>
          {status.error && <div style={{ fontSize: '0.9rem', color: '#666' }}>{status.error}</div>}
        </div>
        <p><strong>Enabled:</strong> {status.enabled ? 'Yes' : 'No'}</p>
        <p><strong>WAHA URL:</strong> {status.wahaUrl || 'Not configured'}</p>
      </div>

      <div style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h3 style={{ marginBottom: '1rem', color: '#25d366' }}>Test WhatsApp</h3>
        <p style={{ marginBottom: '1rem', color: '#666' }}>Send a test message to verify WhatsApp integration</p>
        <button
          onClick={onTest}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#25d366',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Send Test Message
        </button>
      </div>
    </div>
  </div>
);

// Analytics Tab Component
const AnalyticsTab = ({ stats, orders }) => (
  <div style={{ padding: '2rem' }}>
    <h2 style={{ marginBottom: '2rem', color: '#007bff' }}>📈 Analytics & Reports</h2>

    <div style={{
      display: 'grid',
      gap: '2rem',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))'
    }}>
      <div style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h3 style={{ marginBottom: '1rem' }}>Revenue Overview</h3>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
          ₹{stats.revenue || 0}
        </div>
        <p style={{ color: '#666' }}>Total Revenue Generated</p>
      </div>

      <div style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
        <h3 style={{ marginBottom: '1rem' }}>Order Status Breakdown</h3>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <div>Pending: <strong>{stats.pending || 0}</strong></div>
          <div>Confirmed: <strong>{stats.confirmed || 0}</strong></div>
          <div>Preparing: <strong>{stats.preparing || 0}</strong></div>
          <div>Delivered: <strong>{stats.delivered || 0}</strong></div>
          <div>Cancelled: <strong>{stats.cancelled || 0}</strong></div>
        </div>
      </div>
    </div>
  </div>
);

// Helper Components
const StatCard = ({ title, value, color, icon }) => (
  <div style={{
    padding: '1.5rem',
    background: 'white',
    borderRadius: '8px',
    border: '1px solid #ddd',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  }}>
    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
    <div style={{ fontSize: '2rem', fontWeight: 'bold', color, marginBottom: '0.5rem' }}>
      {value}
    </div>
    <div style={{ color: '#666', fontSize: '0.9rem' }}>{title}</div>
  </div>
);

const QuickActionButton = ({ text, color }) => (
  <button style={{
    padding: '0.5rem 1rem',
    background: color,
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  }}>
    {text}
  </button>
);

const QuickFilterButton = ({ text, onClick }) => (
  <button
    onClick={onClick}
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
    {text}
  </button>
);

const OrdersTable = ({ orders, onStatusUpdate }) => (
  <div style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#f8f9fa' }}>
          <th style={{ padding: '12px 8px', textAlign: 'left', border: '1px solid #ddd' }}>Order ID</th>
          <th style={{ padding: '12px 8px', textAlign: 'left', border: '1px solid #ddd' }}>Customer</th>
          <th style={{ padding: '12px 8px', textAlign: 'left', border: '1px solid #ddd' }}>Date</th>
          <th style={{ padding: '12px 8px', textAlign: 'left', border: '1px solid #ddd' }}>Status</th>
          <th style={{ padding: '12px 8px', textAlign: 'right', border: '1px solid #ddd' }}>Total</th>
          <th style={{ padding: '12px 8px', textAlign: 'center', border: '1px solid #ddd' }}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {orders.map(order => (
          <tr key={order._id}>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd' }}>
              #{order._id?.slice(-6)}
            </td>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd' }}>
              <div>
                <strong>{order.contact?.name}</strong><br />
                <small>{order.contact?.phone}</small>
              </div>
            </td>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd' }}>
              {new Date(order.createdAt).toLocaleDateString('en-IN')}
            </td>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd' }}>
              <select
                value={order.status}
                onChange={(e) => onStatusUpdate(order._id, e.target.value)}
                style={{ padding: '4px', borderRadius: '4px' }}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </td>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>
              ₹{order.total}
            </td>
            <td style={{ padding: '12px 8px', border: '1px solid #ddd', textAlign: 'center' }}>
              <OrderActions order={order} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
