import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [customerDetails, setCustomerDetails] = useState({
    name: '', phone: '', room: '', instructions: ''
  });
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadMenu();
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    saveCartToStorage();
  }, [cart]);

  const loadMenu = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/menu');
      setItems(data.items);

      const availableItemIds = data.items.filter(item => item.available).map(item => item._id);
      const filteredCart = {};
      Object.entries(cart).forEach(([id, item]) => {
        if (availableItemIds.includes(id)) {
          filteredCart[id] = item;
        }
      });
      if (Object.keys(filteredCart).length !== Object.keys(cart).length) {
        setCart(filteredCart);
      }
    } catch (e) {
      setError('Failed to load menu. Please try again.');
      console.error('Menu load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadCartFromStorage = () => {
    const stored = localStorage.getItem('hk_cart');
    if (stored) {
      const cartArray = JSON.parse(stored);
      const cartObj = {};
      cartArray.forEach(item => {
        cartObj[item._id] = item;
      });
      setCart(cartObj);
    }
  };

  const saveCartToStorage = () => {
    const cartArray = Object.values(cart);
    localStorage.setItem('hk_cart', JSON.stringify(cartArray));
  };

  const changeQuantity = (item, delta) => {
    if (!item.available) {
      alert('This item is currently unavailable');
      return;
    }

    const currentQty = cart[item._id]?.qty || 0;
    const newQty = Math.max(0, currentQty + delta);

    if (newQty === 0) {
      const newCart = { ...cart };
      delete newCart[item._id];
      setCart(newCart);
    } else {
      setCart({
        ...cart,
        [item._id]: { ...item, qty: newQty }
      });
    }
  };

  const removeFromCart = (itemId) => {
    const newCart = { ...cart };
    delete newCart[itemId];
    setCart(newCart);
  };

  const calculateTotal = () => {
    return Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const placeOrder = async () => {
    if (!customerDetails.name || !customerDetails.phone || !customerDetails.room) {
      alert('Please fill in all guest details');
      return;
    }

    if (Object.keys(cart).length === 0) {
      alert('Your cart is empty');
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(customerDetails.phone)) {
      alert('Please enter a valid 10-digit phone number starting with 6, 7, 8, or 9');
      return;
    }

    try {
      setIsPlacingOrder(true);

      const availableCartItems = Object.values(cart).filter(item => {
        const menuItem = items.find(m => m._id === item._id);
        return menuItem && menuItem.available;
      });

      if (availableCartItems.length === 0) {
        alert('All items in your cart are currently unavailable. Please refresh and try again.');
        return;
      }

      const orderItems = availableCartItems.map(i => ({ itemId: i._id, qty: i.qty }));

      const orderData = {
        items: orderItems,
        contact: {
          name: customerDetails.name,
          phone: customerDetails.phone,
          address: `Room ${customerDetails.room}`
        },
        notes: customerDetails.instructions || '',
        paymentMethod: 'room_charge'
      };

      const { data } = await api.post('/orders', orderData);

      setCart({});
      setCustomerDetails({ name: '', phone: '', room: '', instructions: '' });
      localStorage.removeItem('hk_cart');

      alert(`Order placed successfully!\nOrder ID: ${data.orderId}\nWe'll deliver to Room ${customerDetails.room}`);

    } catch (e) {
      console.error('Order error:', e);
      const errorMessage = e.response?.data?.error?.message || 'Failed to place order. Please try again.';
      alert(errorMessage);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }} className="pulse">🍽️</div>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>Loading our delicious menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😔</div>
          <p style={{ fontSize: '1.2rem', color: '#dc3545' }}>{error}</p>
        </div>
      </div>
    );
  }

  const categories = [...new Set(items.map(item => item.category))];
  const cartItems = Object.values(cart);
  const total = calculateTotal();

  const categoryEmojis = {
    'Breakfast': '🌅',
    'Lunch': '☀️',
    'Dinner': '🌙',
    'Snacks': '🍿',
    'Beverages': '🥤',
    'Desserts': '🍰',
    'Appetizers': '🥗',
    'Main Course': '🍛',
    'Non-Veg': '🍖',
    'Vegetarian': '🥬',
    'Vegan': '🌱'
  };

  return (
    <div className="menu-page">
      <div className="menu-container">
        {/* Menu Section */}
        <div className="menu-section">
          {/* Header */}
          <div className="menu-header">
            <h1 className="menu-title">
              🌾 Himkosi Farmstay
            </h1>
            <p className="menu-subtitle">
              Farm-to-table dining experience
            </p>
          </div>

          {/* Menu Categories */}
          {categories.map(category => (
            <section key={category} className="category-section">
              <div className="category-container">
                <h2 className="category-title">
                  <span className="category-emoji">
                    {categoryEmojis[category] || '🍴'}
                  </span>
                  {category}
                </h2>

                <div className="menu-list">
                  {items.filter(item => item.category === category).map(item => (
                    <div
                      key={item._id}
                      className={`menu-item-list ${!item.available ? 'unavailable' : ''} ${cart[item._id] ? 'in-cart' : ''}`}
                    >

                      {/* Unavailable Overlay */}
                      {!item.available && <div className="unavailable-overlay" />}

                      <div className="item-list-content">
                        <div className="item-list-info">
                          <div className="item-list-header">
                            <h3 className="item-list-name">
                              {item.name}
                            </h3>
                            {!item.available && (
                              <span className="unavailable-badge">Unavailable</span>
                            )}
                          </div>

                          {item.description && (
                            <p className="item-list-description">
                              {item.description}
                            </p>
                          )}

                          <div className="item-list-price">
                            ₹{item.price}
                          </div>
                        </div>

                        {/* Horizontal Quantity Controls */}
                        <div className="quantity-controls-horizontal">
                          <button
                            className="qty-btn-horizontal qty-minus"
                            onClick={() => changeQuantity(item, -1)}
                            disabled={!item.available || (cart[item._id]?.qty || 0) === 0}
                          >
                            −
                          </button>

                          <div className="quantity-display-horizontal">
                            {cart[item._id]?.qty || 0}
                          </div>

                          <button
                            className="qty-btn-horizontal qty-plus"
                            onClick={() => changeQuantity(item, 1)}
                            disabled={!item.available}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Cart Sidebar - Keep same as before */}
        <div className="cart-sidebar">
          <div className="cart-header">
            <h3 className="cart-title">🛒 Your Order</h3>
            <p className="cart-subtitle">{cartItems.length} items selected</p>
          </div>

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🍽️</div>
              <p className="empty-cart-text">Your cart is empty</p>
              <p className="empty-cart-subtext">Add some delicious items from our menu!</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="cart-items">
                {cartItems.map(item => (
                  <div key={item._id} className="cart-item">
                    <div className="cart-item-content">
                      <div className="cart-item-info">
                        <h5 className="cart-item-name">{item.name}</h5>
                        <div className="cart-item-calculation">
                          <span>₹{item.price}</span>
                          <span>×</span>
                          <span>{item.qty}</span>
                          <span>=</span>
                          <span className="cart-item-total">₹{item.price * item.qty}</span>
                        </div>
                      </div>
                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(item._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="cart-total">
                <div className="total-label">Total Amount</div>
                <div className="total-amount">₹{total}</div>
              </div>

              {/* Customer Details Form */}
              <div className="customer-form">
                <h4 className="form-title">🏨 Guest Details</h4>

                <div className="form-group">
                  <div className="input-icon">👤</div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Guest Name *"
                    value={customerDetails.name}
                    onChange={(e) => setCustomerDetails({...customerDetails, name: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <div className="input-icon">📞</div>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="Phone Number *"
                    value={customerDetails.phone}
                    onChange={(e) => setCustomerDetails({...customerDetails, phone: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <div className="input-icon">🏠</div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Room Number *"
                    value={customerDetails.room}
                    onChange={(e) => setCustomerDetails({...customerDetails, room: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <div className="input-icon">📝</div>
                  <textarea
                    className="form-textarea"
                    placeholder="Special Instructions (optional)"
                    value={customerDetails.instructions}
                    onChange={(e) => setCustomerDetails({...customerDetails, instructions: e.target.value})}
                  />
                </div>
              </div>

              {/* Place Order Button */}
              <button
                className={`place-order-btn ${isPlacingOrder ? 'placing' : ''}`}
                onClick={placeOrder}
                disabled={isPlacingOrder}
              >
                {isPlacingOrder ? (
                  <>
                    <span className="btn-icon">⏳</span>
                    Placing Order...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">🚀</span>
                    Place Order - ₹{total}
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
