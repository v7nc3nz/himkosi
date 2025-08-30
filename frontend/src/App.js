import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Admin from './pages/Admin';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const AdminOnly = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') return <Navigate to="/admin-login" replace />;
  return children;
};

const Navigation = () => {
  const { user, logout } = useAuth();
  return (
    <nav style={{
      padding: '1rem 2rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <Link to="/" style={{
          textDecoration:'none',
          fontWeight:'bold',
          color:'white',
          fontSize:'1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          🌾 Himkosi Farmstay
        </Link>
        <Link to="/menu" style={{
          color:'white',
          textDecoration:'none',
          padding: '0.5rem 1rem',
          borderRadius: '25px',
          background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease'
        }}>
          Menu
        </Link>
      </div>
      <div>
        {user?.role === 'admin' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/admin" style={{
              marginRight:'15px',
              color:'white',
              textDecoration:'none',
              padding: '0.5rem 1rem',
              borderRadius: '25px',
              background: 'rgba(255,255,255,0.2)'
            }}>
              Admin Panel
            </Link>
            <button
              onClick={logout}
              style={{
                background:'rgba(255,255,255,0.3)',
                color:'white',
                border:'none',
                padding:'0.5rem 1rem',
                borderRadius:'25px',
                cursor:'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link to="/admin-login" style={{
            fontSize:'0.9rem',
            color:'rgba(255,255,255,0.9)',
            textDecoration:'none',
            padding: '0.5rem 1rem',
            borderRadius: '25px',
            background: 'rgba(255,255,255,0.1)'
          }}>
            Staff Login
          </Link>
        )}
      </div>
    </nav>
  );
};


export default function App() {
  return (
    <AuthProvider>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/admin" element={<AdminOnly><Admin /></AdminOnly>} />
        <Route path="/admin-login" element={<Login />} />
      </Routes>
    </AuthProvider>
  );
}
