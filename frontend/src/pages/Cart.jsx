import React, { useState } from 'react';
import { total, updateQty, removeFromCart } from '../utils/cart';
import { Link } from 'react-router-dom';

export default function Cart() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('hk_cart')||'[]'));

  const updateLocalCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('hk_cart', JSON.stringify(newCart));
  };

  const handleQtyChange = (id, newQty) => {
    if (newQty <= 0) {
      updateLocalCart(removeFromCart(cart, id));
    } else {
      updateLocalCart(updateQty(cart, id, newQty));
    }
  };

  const handleRemove = (id) => {
    updateLocalCart(removeFromCart(cart, id));
  };

  const t = total(cart);

  if (cart.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Your Cart is Empty</h2>
        <p style={{ margin: '1rem 0', color: '#666' }}>
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link 
          to="/menu" 
          style={{ 
            display: 'inline-block',
            padding: '1rem 2rem', 
            background: '#007bff', 
            color: 'white', 
            textDecoration: 'none', 
            borderRadius: '8px' 
          }}
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Shopping Cart</h2>

      <div style={{ background: '#f8f9fa', borderRadius: '8px', overflow: 'hidden' }}>
        {cart.map(item => (
          <div key={item._id} style={{ 
            padding: '1rem', 
            borderBottom: '1px solid #e9ecef',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{item.name}</h4>
              <p style={{ margin: 0, color: '#007bff', fontWeight: 'bold' }}>₹{item.price}</p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button 
                  onClick={() => handleQtyChange(item._id, item.qty - 1)}
                  style={{ 
                    width: '30px', 
                    height: '30px', 
                    border: '1px solid #ddd', 
                    background: '#fff',
                    cursor: 'pointer'
                  }}
                >
                  -
                </button>
                <span style={{ minWidth: '30px', textAlign: 'center' }}>{item.qty}</span>
                <button 
                  onClick={() => handleQtyChange(item._id, item.qty + 1)}
                  style={{ 
                    width: '30px', 
                    height: '30px', 
                    border: '1px solid #ddd', 
                    background: '#fff',
                    cursor: 'pointer'
                  }}
                >
                  +
                </button>
              </div>

              <div style={{ fontWeight: 'bold', minWidth: '80px', textAlign: 'right' }}>
                ₹{item.price * item.qty}
              </div>

              <button 
                onClick={() => handleRemove(item._id)}
                style={{ 
                  padding: '0.5rem', 
                  background: '#dc3545', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: '1.5rem',
        padding: '1rem',
        background: '#007bff',
        color: 'white',
        borderRadius: '8px'
      }}>
        <h3 style={{ margin: 0 }}>Total: ₹{t}</h3>
        <Link 
          to="/checkout" 
          style={{ 
            padding: '1rem 2rem', 
            background: 'white', 
            color: '#007bff', 
            textDecoration: 'none', 
            borderRadius: '8px',
            fontWeight: 'bold'
          }}
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}