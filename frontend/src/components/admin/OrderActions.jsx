import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

// Print function - moved inline since PrintBill import is missing
const printOrderBill = (order) => {
  const printWindow = window.open('', 'Print Order', 'width=800,height=600');

  const orderDate = new Date(order.createdAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const itemsHtml = order.items?.map(item => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.item?.name || 'Item'}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.qty}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.priceAtPurchase}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold;">₹${item.qty * item.priceAtPurchase}</td>
    </tr>
  `).join('') || '<tr><td colspan="4">No items</td></tr>';

  const billHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order Bill #${order._id?.slice(-6)}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007bff; padding-bottom: 20px; }
        .logo { font-size: 28px; font-weight: bold; color: #007bff; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background-color: #007bff; color: white; padding: 12px 8px; text-align: left; }
        th:last-child, td:last-child { text-align: right; }
        .total-row { background-color: #e7f3ff !important; font-weight: bold; font-size: 18px; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #007bff; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🏔️ HIMKOSI FARMSTAY</div>
        <div>Village Himkosi, Uttarakhand | Phone: +91-9876543210</div>
      </div>
      <div>
        <h3>🧾 Order Details</h3>
        <p><strong>Order ID:</strong> #${order._id?.slice(-6) || 'N/A'}</p>
        <p><strong>Date & Time:</strong> ${orderDate}</p>
        <p><strong>Customer:</strong> ${order.contact?.name || 'N/A'}</p>
        <p><strong>Phone:</strong> ${order.contact?.phone || 'N/A'}</p>
        <p><strong>Room number:</strong> ${order.contact?.address || 'N/A'}</p>
      </div>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th style="text-align: center;">Qty</th>
            <th style="text-align: right;">Price</th>
            <th style="text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
          <tr class="total-row">
            <td colspan="3" style="padding: 12px 8px; text-align: right;">GRAND TOTAL:</td>
            <td style="padding: 12px 8px; text-align: right;">₹${order.total || 0}</td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <p>🙏 Thank you for choosing Himkosi Farmstay!</p>
        <p style="font-size: 10px;">Bill generated on ${new Date().toLocaleString('en-IN')}</p>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(billHtml);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
};

export const OrderActions = ({ order }) => {
  const { user } = useAuth();

  // Only render for admin users
  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <button
        onClick={() => printOrderBill(order)}
        style={{
          padding: '0.5rem 1rem',
          background: '#007bff',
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
        🖨️ Print Bill
      </button>
    </div>
  );
};

export const ExportActions = ({ orders, loading }) => {
  const { user } = useAuth();

  // Only render for admin users
  if (!user || user.role !== 'admin') {
    return (
      <div style={{
        padding: '1rem',
        background: '#f8d7da',
        border: '1px solid #f5c6cb',
        borderRadius: '4px',
        color: '#721c24',
        textAlign: 'center'
      }}>
        <strong>⚠️ Access Restricted</strong><br />
        <small>Export functionality is available to administrators only.</small>
      </div>
    );
  }

  const exportToCSV = () => {
    if (!orders || orders.length === 0) {
      alert('No orders to export');
      return;
    }

    const csvData = orders.map(order => ({
      'Order ID': order._id?.slice(-6) || 'N/A',
      'Date': new Date(order.createdAt).toLocaleDateString('en-IN'),
      'Time': new Date(order.createdAt).toLocaleTimeString('en-IN'),
      'Customer Name': order.contact?.name || 'N/A',
      'Customer Phone': order.contact?.phone || 'N/A',
      'Room/Address': order.contact?.address || 'N/A',
      'Status': order.status || 'pending',
      'Payment Method': order.payment?.method || 'N/A',
      'Payment Status': order.payment?.paid ? 'Paid' : 'Pending',
      'Total Amount': order.total || 0,
      'Items Count': order.items?.length || 0,
      'Items Details': order.items?.map(item =>
        `${item.item?.name || 'Item'} (Qty: ${item.qty}, Price: ₹${item.priceAtPurchase})`
      ).join('; ') || 'N/A',
      'Special Notes': order.notes || 'None',
      'Exported By': user.name,
      'Export Date': new Date().toLocaleString('en-IN'),
      'Export Timestamp': new Date().toISOString()
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const fileName = `himkosi_orders_${new Date().toISOString().split('T')}.csv`;
    saveAs(blob, fileName);

    console.log(`🔒 ADMIN EXPORT: ${user.email} exported ${orders.length} orders to CSV`);
  };

  const exportToXLSX = () => {
    if (!orders || orders.length === 0) {
      alert('No orders to export');
      return;
    }

    const xlsxData = orders.map(order => ({
      'Order ID': order._id?.slice(-6) || 'N/A',
      'Date': new Date(order.createdAt).toLocaleDateString('en-IN'),
      'Time': new Date(order.createdAt).toLocaleTimeString('en-IN'),
      'Customer Name': order.contact?.name || 'N/A',
      'Customer Phone': order.contact?.phone || 'N/A',
      'Room/Address': order.contact?.address || 'N/A',
      'Status': order.status || 'pending',
      'Payment Method': order.payment?.method || 'N/A',
      'Payment Status': order.payment?.paid ? 'Paid' : 'Pending',
      'Total Amount': order.total || 0,
      'Items Count': order.items?.length || 0,
      'Special Notes': order.notes || 'None',
      'Exported By': user.name,
      'Export Date': new Date().toLocaleString('en-IN'),
      'Export Timestamp': new Date().toISOString()
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(xlsxData);

    // Auto-size columns
    const colWidths = [];
    Object.keys(xlsxData || {}).forEach((key, i) => {
      colWidths[i] = { wch: Math.max(key.length, 15) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    const fileName = `himkosi_orders_${new Date().toISOString().split('T')}.xlsx`;
    XLSX.writeFile(wb, fileName);

    console.log(`🔒 ADMIN EXPORT: ${user.email} exported ${orders.length} orders to XLSX`);
  };

  return (
    <div style={{
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
      padding: '1.5rem',
      background: '#e7f3ff',
      borderRadius: '8px',
      border: '1px solid #b3d9ff',
      alignItems: 'center'
    }}>
      <div style={{ flex: 1 }}>
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#007bff' }}>
          🔒 Admin Export Controls
        </h4>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>
          Export order data for analysis and reporting -  Admin access verified
        </p>
      </div>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button
          onClick={exportToCSV}
          disabled={loading || !orders?.length}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            opacity: loading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📊 Export CSV
        </button>
        <button
          onClick={exportToXLSX}
          disabled={loading || !orders?.length}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            opacity: loading ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📋 Export XLSX
        </button>
      </div>
    </div>
  );
};
