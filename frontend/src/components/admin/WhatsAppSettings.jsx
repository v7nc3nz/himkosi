import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function WhatsAppSettings() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('🌾 Test message from Himkosi Farmstay!\n\nThis is a test of our WhatsApp notification system.\n\nIf you received this message, our system is working correctly! ✅');

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/whatsapp/status');
      console.log('WhatsApp status response:', data); // Debug log
      setStatus(data);
    } catch (e) {
      console.error('Failed to load WhatsApp status:', e);
      setStatus({ status: 'error', error: 'Failed to connect to WhatsApp service' });
    } finally {
      setLoading(false);
    }
  };

  const startSession = async () => {
    try {
      setLoading(true);
      const { data } = await api.post('/whatsapp/start');
      alert('WhatsApp session started! Check WAHA dashboard at http://localhost:3000 to scan QR code.');
      await loadStatus();
    } catch (e) {
      alert('Failed to start WhatsApp session: ' + (e.response?.data?.error || e.message));
    } finally {
      setLoading(false);
    }
  };

  const sendTestMessage = async () => {
    if (!testPhone.trim()) {
      alert('Please enter a phone number');
      return;
    }

    try {
      setLoading(true);
      await api.post('/whatsapp/test', {
        phone: testPhone,
        message: testMessage
      });
      alert('Test message sent successfully! Check the recipient\'s WhatsApp.');
    } catch (e) {
      alert('Failed to send test message: ' + (e.response?.data?.error || e.message));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'WORKING': return '#28a745';
      case 'STARTING': return '#ffc107';
      case 'SCAN_QR_CODE': return '#17a2b8';
      case 'FAILED': return '#dc3545';
      case 'STOPPED': return '#6c757d';
      case 'disabled': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'WORKING': return '✅';
      case 'STARTING': return '⏳';
      case 'SCAN_QR_CODE': return '📱';
      case 'FAILED': return '❌';
      case 'STOPPED': return '⏹️';
      case 'disabled': return '🚫';
      default: return '❓';
    }
  };

  // Helper function to safely display connected number
  const getConnectedNumber = (me) => {
    if (!me) return null;

    // Handle different response formats
    if (typeof me === 'string') {
      return me;
    }

    if (typeof me === 'object') {
      // Handle object with id and pushName
      if (me.id) {
        return me.pushName ? `${me.id} (${me.pushName})` : me.id;
      }
      // Handle other object structures
      return JSON.stringify(me);
    }

    return String(me);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem', color: '#007bff' }}>📱 WhatsApp Integration Settings</h2>

      {/* Status Card */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginBottom: '1.5rem' }}>🔌 Connection Status</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
            <p>Loading WhatsApp status...</p>
          </div>
        ) : status ? (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.5rem',
              padding: '1rem',
              background: '#f8f9fa',
              borderRadius: '8px',
              border: `2px solid ${getStatusColor(status.status)}`
            }}>
              <span style={{ fontSize: '2rem' }}>{getStatusIcon(status.status)}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>
                  Status: <span style={{ color: getStatusColor(status.status) }}>
                    {status.status || 'Unknown'}
                  </span>
                </p>
                {status.me && (
                  <p style={{ margin: '0.25rem 0 0 0', color: '#666' }}>
                    Connected Number: {getConnectedNumber(status.me)}
                  </p>
                )}
                {status.error && (
                  <p style={{ margin: '0.25rem 0 0 0', color: '#dc3545', fontSize: '0.9rem' }}>
                    Error: {status.error}
                  </p>
                )}
              </div>
            </div>

            {status.status === 'SCAN_QR_CODE' && (
              <div style={{
                background: '#d1ecf1',
                border: '1px solid #bee5eb',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <p style={{ margin: 0, color: '#0c5460' }}>
                  <strong>📱 Action Required:</strong> Please scan the QR code at{' '}
                  <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">
                    http://localhost:3000
                  </a>{' '}
                  with your WhatsApp Business account.
                </p>
              </div>
            )}

            {status.status === 'disabled' && (
              <div style={{
                background: '#f8d7da',
                border: '1px solid #f5c6cb',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <p style={{ margin: 0, color: '#721c24' }}>
                  <strong>🚫 WhatsApp Disabled:</strong> WhatsApp notifications are currently disabled.
                  Set <code>WHATSAPP_ENABLED=true</code> in your .env file to enable.
                </p>
              </div>
            )}

            {status.status === 'error' && (
              <div style={{
                background: '#f8d7da',
                border: '1px solid #f5c6cb',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <p style={{ margin: 0, color: '#721c24' }}>
                  <strong>❌ Connection Error:</strong> Unable to connect to WAHA service.
                  Make sure the WAHA Docker container is running.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                onClick={loadStatus}
                disabled={loading}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '1rem'
                }}
              >
                🔄 Refresh Status
              </button>

              <button
                onClick={startSession}
                disabled={loading || status.status === 'disabled'}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: loading || status.status === 'disabled' ? '#ccc' : '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: loading || status.status === 'disabled' ? 'not-allowed' : 'pointer',
                  fontSize: '1rem'
                }}
              >
                🚀 Start/Restart Session
              </button>

              <a
                href="http://localhost:3000"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#17a2b8',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
              >
                🌐 Open WAHA Dashboard
              </a>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#dc3545' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>❌</div>
            <p>Unable to connect to WhatsApp service. Make sure WAHA is running.</p>
          </div>
        )}
      </div>

      {/* Test Message Card */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginBottom: '1.5rem' }}>🧪 Send Test Message</h3>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            📞 Phone Number (with country code):
          </label>
          <input
            type="tel"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="919876543210 (for India)"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '2px solid #dee2e6',
              borderRadius: '8px',
              fontSize: '1rem'
            }}
          />
          <small style={{ color: '#6c757d', fontSize: '0.85rem' }}>
            Format: Country code + number (e.g., 919876543210 for India)
          </small>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            💬 Test Message:
          </label>
          <textarea
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '2px solid #dee2e6',
              borderRadius: '8px',
              minHeight: '120px',
              fontSize: '1rem',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
        </div>

        <button
          onClick={sendTestMessage}
          disabled={loading || !testPhone.trim() || status?.status === 'disabled' || status?.status !== 'WORKING'}
          style={{
            padding: '0.75rem 2rem',
            background: loading || !testPhone.trim() || status?.status === 'disabled' || status?.status !== 'WORKING' ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading || !testPhone.trim() || status?.status === 'disabled' || status?.status !== 'WORKING' ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold'
          }}
        >
          {loading ? '📤 Sending...' : '📤 Send Test Message'}
        </button>

        {status?.status !== 'WORKING' && status?.status !== 'disabled' && (
          <p style={{ marginTop: '1rem', color: '#856404', fontSize: '0.9rem' }}>
            ⚠️ WhatsApp must be connected (WORKING status) to send test messages.
          </p>
        )}
      </div>

      {/* Setup Instructions */}
      <div style={{
        background: '#f8f9fa',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginBottom: '1.5rem' }}>📋 Setup Instructions</h3>

        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ color: '#007bff', marginBottom: '1rem' }}>🚀 Initial Setup:</h4>
          <ol style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
            <li>Make sure WAHA Docker container is running: <code style={{ background: '#e9ecef', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>docker compose up -d</code></li>
            <li>Visit <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">http://localhost:3000</a> to access WAHA dashboard</li>
            <li>Click "Start/Restart Session" button above</li>
            <li>Scan the QR code with your WhatsApp Business account</li>
            <li>Once connected (WORKING status), test with the form above</li>
            <li>Configure <code style={{ background: '#e9ecef', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>WHATSAPP_ADMIN_PHONE</code> in your .env file</li>
          </ol>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: '#d4edda', borderRadius: '8px', border: '1px solid #c3e6cb' }}>
            <strong>📱 Phone Number Format:</strong>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
              Use international format without + sign:<br/>
              <code>919876543210</code> (for India)<br/>
              <code>1234567890</code> (for US)
            </p>
          </div>

          <div style={{ padding: '1rem', background: '#d1ecf1', borderRadius: '8px', border: '1px solid #bee5eb' }}>
            <strong>🔄 Auto Notifications:</strong>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
              Guests automatically receive WhatsApp updates when:<br/>
              • New order is placed<br/>
              • Order status changes
            </p>
          </div>

          <div style={{ padding: '1rem', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffeaa7' }}>
            <strong>⚙️ Environment Variables:</strong>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
              Required in <code>.env</code>:<br/>
              <code>WHATSAPP_ADMIN_PHONE=919876543210</code><br/>
              <code>WAHA_URL=http://127.0.0.1:3000</code><br/>
              <code>WHATSAPP_ENABLED=true</code>
            </p>
          </div>
        </div>

        {/* Debug Information */}
        {status && (
          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            background: '#e9ecef',
            borderRadius: '8px',
            fontSize: '0.85rem'
          }}>
            <strong>🔧 Debug Info:</strong>
            <pre style={{
              margin: '0.5rem 0 0 0',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              overflow: 'auto',
              maxHeight: '150px'
            }}>
              {JSON.stringify(status, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
