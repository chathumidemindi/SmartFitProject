import { useEffect, useState } from 'react';

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Fetch orders from MongoDB
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders');
        const data = await res.json();
        if (data.success) {
          setOrders(data.orders);
          if (data.orders.length > 0 && !selectedOrderId) {
            setSelectedOrderId(data.orders[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const selectedOrder = orders.find((o) => o._id === selectedOrderId);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? data.order : o));
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-page-header">
          <h2>Orders</h2>
          <p>Loading orders from database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Orders</h2>
        <p>Track fulfillment stages and keep customers informed.</p>
      </div>

      <div className="admin-orders-layout">
        {/* Orders List */}
        <section className="admin-panel" style={{ minWidth: 0 }}>
          <header>
            <h3>All Orders ({orders.length})</h3>
            <p>Real-time orders from MongoDB.</p>
          </header>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Payment</th>
                  <th scope="col">Status</th>
                  <th scope="col">Total</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className={order._id === selectedOrder?._id ? 'admin-row--active' : ''}
                    onClick={() => setSelectedOrderId(order._id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {order._id.slice(-8).toUpperCase()}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{order.customerName}</td>
                    <td>
                      <span className={`admin-pill ${order.paymentStatus === 'paid' ? 'admin-pill--success' : ''}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-pill ${order.orderStatus === 'delivered' || order.orderStatus === 'confirmed' ? 'admin-pill--success' : ''}`}
                        style={{ textTransform: 'capitalize' }}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: '600' }}>
                      LKR {Number(order.totalAmount).toLocaleString('en-LK')}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-table-empty">
                      No orders yet. Orders will appear here after customers complete Stripe payments.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Order Detail Panel */}
        {selectedOrder && (
          <section className="admin-panel" style={{ minWidth: 0 }}>
            <header>
              <h3>Order Details</h3>
              <p style={{ fontFamily: 'monospace', fontSize: '0.82rem', wordBreak: 'break-all' }}>
                ID: {selectedOrder._id}
              </p>
            </header>
            <div className="admin-form-grid">
              <label>
                Order Status
                <select
                  value={selectedOrder.orderStatus}
                  onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Payment Status
                <input value={selectedOrder.paymentStatus} readOnly />
              </label>
              <label>
                Customer Name
                <input value={selectedOrder.customerName} readOnly />
              </label>
              <label>
                Email
                <input value={selectedOrder.email} readOnly />
              </label>
              <label>
                Phone
                <input value={selectedOrder.phone || '—'} readOnly />
              </label>
              <label>
                Shipping Address
                <textarea
                  rows={3}
                  value={`${selectedOrder.shippingAddress || ''}\n${selectedOrder.city || ''}`}
                  readOnly
                />
              </label>
              <label>
                Subtotal
                <input value={`LKR ${Number(selectedOrder.subtotal).toLocaleString('en-LK')}`} readOnly />
              </label>
              <label>
                Delivery Fee
                <input value={`LKR ${Number(selectedOrder.deliveryFee).toLocaleString('en-LK')}`} readOnly />
              </label>
              <label>
                Total Amount
                <input value={`LKR ${Number(selectedOrder.totalAmount).toLocaleString('en-LK')}`} readOnly />
              </label>
            </div>

            <div className="admin-subsection">
              <h4>Products ({selectedOrder.products.length})</h4>
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Size</th>
                      <th scope="col">Color</th>
                      <th scope="col">Qty</th>
                      <th scope="col">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.products.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ maxWidth: '200px', wordBreak: 'break-word' }}>{item.name}</td>
                        <td>{item.size || '—'}</td>
                        <td style={{ textTransform: 'capitalize' }}>{item.color || '—'}</td>
                        <td>{item.quantity}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>LKR {Number(item.price).toLocaleString('en-LK')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
