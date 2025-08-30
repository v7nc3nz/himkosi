import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#007bff' }}>
          🏨 Welcome to Resort Dining
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2rem' }}>
          Order delicious meals directly to your room or enjoy at our restaurant
        </p>
        <Link
          to="/menu"
          style={{
            display: 'inline-block',
            padding: '1rem 2rem',
            background: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
            fontSize: '1.1rem',
            fontWeight: 'bold'
          }}
        >
          View Menu 🍽️
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '3rem' }}>
        <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ color: '#007bff', marginBottom: '1rem' }}>🏨 Room Service</h3>
          <p>Order directly to your room!</p>
        </div>
        <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ color: '#007bff', marginBottom: '1rem' }}>⏱️ Quick Service</h3>
          <p>Fresh meals prepared and delivered within 30-45 minutes</p>
        </div>
      </div>
    </div>
  );
}
