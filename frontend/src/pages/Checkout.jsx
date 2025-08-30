import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { total } from '../utils/cart';

export default function Checkout() {
  const [method, setMethod] = useState('room_charge');
  const [contact, setContact] = useState({ name:'', phone:'', room:'' });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const cart = JSON.parse(localStorage.getItem('hk_cart')||'[]');
  const cartTotal = total(cart);

  const placeOrder = async () => {
    if (!contact.name || !contact.phone || !contact.room) {
      alert('Please fill in all guest details');
      return;
    }

    try {
      setLoading(true);
      const items = cart.map(i => ({ itemId: i._id, qty: i.qty }));

      // Create order without authentication
      const orderData = {
        items,
        contact: {
          name: contact.name,
          phone: contact.phone,
          address: `Room ${contact.room}` // Use room as address
        },
        notes,
        paymentMethod: method
      };

      const { data } = await api.post('/orders', orderData);

      localStorage.removeItem('hk_cart');
      alert(`Order placed successfully! Order ID: ${data.orderId}\nWe'll deliver to Room ${contact.room}`);
      nav('/');
    } catch (e) {
      alert('Failed to place order. Please try again.');
      console.error('Order error:', e);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>No items in your order</h2>
        <p>Please add items from the menu.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Complete Your Order</h2>

      {/* Order Summary */}
      <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '8px', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
        {cart.map(i => (
          <div key={i._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>{i.name} x {i.qty}</span>
            <span>₹{i.price * i.qty}</span>
          </div>
        ))}
        <hr />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
          <span>Total</span>
          <span>₹{cartTotal}</span>
        </div>
      </div>

      {/* Guest Details */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Guest Details</h3>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Guest Name *
          </label>
          <input
            type="text"
            value={contact.name}
            onChange={e=>setContact({...contact, name:e.target.value})}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            placeholder="Enter guest name"
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Phone Number *
          </label>
          <input
            type="tel"
            value={contact.phone}
            onChange={e=>setContact({...contact, phone:e.target.value})}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            placeholder="Enter phone number"
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Room Number *
          </label>
          <input
            type="text"
            value={contact.room}
            onChange={e=>setContact({...contact, room:e.target.value})}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            placeholder="Enter room number (e.g., 201, Villa 5)"
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Payment Method
          </label>
          <select
            value={method}
            onChange={e=>setMethod(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
          >
            <option value="room_charge">💳 Charge to Room</option>
            <option value="cod">💵 Cash on Delivery</option>
          </select>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Special Requests (Optional)
          </label>
          <textarea
            value={notes}
            onChange={e=>setNotes(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem',
              minHeight: '60px'
            }}
            placeholder="Any special dietary requirements or delivery instructions..."
          />
        </div>
      </div>

      <button
        onClick={placeOrder}
        disabled={loading}
        style={{
          width: '100%',
          padding: '1rem',
          background: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Placing Order...' : `Place Order - ₹${cartTotal}`}
      </button>
    </div>
  );
}
