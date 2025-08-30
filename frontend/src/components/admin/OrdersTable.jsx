import React from 'react';

export default function OrdersTable({ orders, onUpdate, onAcceptReject }) {
  if (!orders.length) {
    return <p>No orders found.</p>;
  }

  const statusColors = {
    pending: '#ffc107',
    confirmed: '#007bff',
    preparing: '#fd7e14',
    out_for_delivery: '#6f42c1',
    delivered: '#28a745',
    cancelled: '#dc3545'
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const orderTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - orderTime) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Order Details</th>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Guest Info</th>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Items & Total</th>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Payment</th>
            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order._id} style={{
              background: order.status === 'pending' ? '#fff3cd' :
                          order.status === 'cancelled' ? '#f8d7da' : 'white'
            }}>
              {/* Order Details */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <div>
                  <strong style={{ color: '#007bff' }}>#{order._id.slice(-6)}</strong>
                  <br />
                  <small style={{ color: '#666' }}>
                    {getTimeAgo(order.createdAt)}
                  </small>
                  <br />
                  <small style={{ color: '#666' }}>
                    {new Date(order.createdAt).toLocaleString('en-IN')}
                  </small>
                </div>
              </td>

              {/* Guest Info */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <div>
                  <strong>{order.contact?.name}</strong><br/>
                  <small>📞 {order.contact?.phone}</small><br/>
                  <small>🏠 {order.contact?.address || 'N/A'}</small>
                  {order.notes && (
                    <>
                      <br />
                      <small style={{ color: '#666', fontStyle: 'italic' }}>
                        📝 {order.notes}
                      </small>
                    </>
                  )}
                </div>
              </td>

              {/* Items & Total */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    {order.items?.map((item, index) => (
                      <div key={index} style={{ fontSize: '0.9rem', marginBottom: '2px' }}>
                        {item.item?.name || 'Unknown Item'} × {item.qty}
                      </div>
                    )) || 'No items'}
                  </div>
                  <strong style={{ color: '#007bff', fontSize: '1.1rem' }}>
                    Total: ₹{order.total}
                  </strong>
                </div>
              </td>

              {/* Status */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <span style={{
                  padding: '6px 12px',
                  borderRadius: '20px',
                  background: statusColors[order.status] || '#6c757d',
                  color: 'white',
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {order.status.replace('_', ' ')}
                </span>
              </td>

              {/* Payment */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <div>
                  <div style={{ marginBottom: '4px' }}>
                    {order.payment?.method === 'cod' ? '💵 Room Charge' : '💳 ' + order.payment?.method}
                  </div>
                  <small style={{
                    color: order.payment?.paid ? '#28a745' : '#dc3545',
                    fontWeight: 'bold'
                  }}>
                    {order.payment?.paid ? '✓ Paid' : '✗ Unpaid'}
                  </small>
                </div>
              </td>

              {/* Actions */}
              <td style={{ padding: '12px', border: '1px solid #ddd', verticalAlign: 'top' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>

                  {/* Accept/Reject for Pending Orders */}
                  {order.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => onAcceptReject(order._id, 'accept')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.85rem',
                          background: '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        ✓ Accept
                      </button>
                      <button
                        onClick={() => onAcceptReject(order._id, 'reject')}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.85rem',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        ✗ Reject
                      </button>
                    </div>
                  )}

                  {/* Status Progression for Accepted Orders */}
                  {order.status === 'confirmed' && (
                    <button
                      onClick={() => onUpdate(order._id, 'preparing')}
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.85rem',
                        background: '#fd7e14',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      🔥 Start Preparing
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <button
                      onClick={() => onUpdate(order._id, 'out_for_delivery')}
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.85rem',
                        background: '#6f42c1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      🚚 Out for Delivery
                    </button>
                  )}

                  {order.status === 'out_for_delivery' && (
                    <button
                      onClick={() => onUpdate(order._id, 'delivered')}
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.85rem',
                        background: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      ✅ Mark Delivered
                    </button>
                  )}

                  {/* Status Info for Final States */}
                  {order.status === 'delivered' && (
                    <span style={{
                      padding: '6px 12px',
                      fontSize: '0.85rem',
                      background: '#28a745',
                      color: 'white',
                      borderRadius: '4px',
                      textAlign: 'center'
                    }}>
                      ✅ Completed
                    </span>
                  )}

                  {order.status === 'cancelled' && (
                    <span style={{
                      padding: '6px 12px',
                      fontSize: '0.85rem',
                      background: '#dc3545',
                      color: 'white',
                      borderRadius: '4px',
                      textAlign: 'center'
                    }}>
                      ❌ Cancelled
                    </span>
                  )}

                  {/* Mark as Paid Option */}
                  {!order.payment?.paid && order.status !== 'cancelled' && (
                    <button
                      onClick={() => onUpdate(order._id, order.status, true)}
                      style={{
                        padding: '4px 8px',
                        fontSize: '0.8rem',
                        background: '#17a2b8',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      💳 Mark Paid
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
