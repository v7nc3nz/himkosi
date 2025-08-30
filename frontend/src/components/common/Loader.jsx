import React from 'react';

export default function Loader() { 
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: '2rem' 
    }}>
      <div>Loading...</div>
    </div>
  ); 
}