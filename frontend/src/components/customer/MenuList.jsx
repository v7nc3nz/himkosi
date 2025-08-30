import React from 'react';

export default function MenuList({ items, onAdd }) {
  if (!items.length) {
    return <p>No menu items available.</p>;
  }

  const categories = [...new Set(items.map(i => i.category))];

  return (
    <div>
      {categories.map(category => (
        <div key={category} style={{ marginBottom: '2rem' }}>
          <h3 style={{ 
            color: '#007bff', 
            borderBottom: '2px solid #007bff', 
            paddingBottom: '0.5rem',
            marginBottom: '1rem' 
          }}>
            {category}
          </h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {items.filter(m => m.category === category).map(m => (
              <div key={m._id} style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px',
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: m.available ? '#fff' : '#f5f5f5'
              }}>
                <div>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: m.available ? '#333' : '#999' }}>
                    {m.name}
                  </h4>
                  {m.description && (
                    <p style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>
                      {m.description}
                    </p>
                  )}
                  <p style={{ margin: 0, fontWeight: 'bold', color: '#007bff' }}>
                    ₹{m.price}
                  </p>
                </div>
                <button 
                  onClick={() => onAdd(m)}
                  disabled={!m.available}
                  style={{
                    padding: '0.5rem 1rem',
                    background: m.available ? '#007bff' : '#ccc',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: m.available ? 'pointer' : 'not-allowed'
                  }}
                >
                  {m.available ? 'Add to Cart' : 'Unavailable'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}