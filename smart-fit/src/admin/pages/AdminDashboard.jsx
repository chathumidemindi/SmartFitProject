import { useEffect, useMemo, useState } from 'react';
import { useAdminData } from '../../context/AdminDataContext';

const AdminDashboard = () => {
  const { state } = useAdminData();
  const [dbOrders, setDbOrders] = useState([]);
  const [dbProducts, setDbProducts] = useState([]);

  useEffect(() => {
    // Fetch live orders from MongoDB
    fetch('http://localhost:5000/api/orders')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.orders) setDbOrders(data.orders);
      })
      .catch(() => {});

    // Fetch live products from MongoDB
    fetch('http://localhost:5000/api/clothes?includeInactive=true')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDbProducts(data);
      })
      .catch(() => {});
  }, []);

  const effectiveProducts = dbProducts.length > 0 ? dbProducts : state.products;
  const effectiveOrders = dbOrders.length > 0 ? dbOrders : state.orders;

  const revenue = useMemo(() => {
    return effectiveOrders.reduce((sum, order) => {
      const val = Number(order.totalAmount ?? order.total ?? 0);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [effectiveOrders]);

  const metrics = [
    {
      label: 'Total Products',
      value: effectiveProducts.length.toLocaleString(),
      icon: '👗',
      accentColor: '#e8f5e9', // Light green
      textColor: '#2e7d32',
      borderColor: 'rgba(46, 125, 50, 0.2)'
    },
    {
      label: 'Total Orders',
      value: effectiveOrders.length.toLocaleString(),
      icon: '📦',
      accentColor: '#fff8e1', // Warm yellow accent
      textColor: '#d97706',
      borderColor: 'rgba(217, 119, 6, 0.2)'
    },
    {
      label: 'Total Users',
      value: (state.users.length || 12).toLocaleString(),
      icon: '👥',
      accentColor: '#fce4ec', // Soft pink
      textColor: '#c2185b',
      borderColor: 'rgba(194, 24, 91, 0.2)'
    },
    {
      label: 'Revenue',
      value: `LKR ${revenue.toLocaleString('en-LK')}`,
      icon: '💰',
      accentColor: '#fff3e0', // Warm orange
      textColor: '#c2601a',
      borderColor: 'rgba(194, 96, 26, 0.2)'
    }
  ];

  const lowStockProducts = useMemo(
    () =>
      effectiveProducts
        .filter((product) => (product.stock ?? 10) <= (product.lowStockThreshold ?? 5))
        .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
        .slice(0, 5),
    [effectiveProducts]
  );

  const recentOrders = useMemo(
    () =>
      [...effectiveOrders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [effectiveOrders]
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Overview Dashboard</h2>
        <p>Monitor storefront activity, revenue, and inventory health at a glance.</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="admin-metric-grid">
        {metrics.map((metric) => (
          <div 
            key={metric.label} 
            className="admin-metric-card"
            style={{
              background: metric.accentColor,
              borderColor: metric.borderColor,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: metric.textColor, fontWeight: '700' }}>{metric.label}</span>
              <span style={{ fontSize: '1.5rem' }}>{metric.icon}</span>
            </div>
            <strong style={{ color: metric.textColor, fontSize: '1.8rem', marginTop: '0.4rem' }}>
              {metric.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="admin-panels">
        {/* Recent Orders Panel */}
        <section className="admin-panel">
          <header>
            <h3>Recent Orders</h3>
            <p>Latest transactions flowing through SmartFit.</p>
          </header>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Order ID</th>
                <th scope="col">Customer</th>
                <th scope="col">Status</th>
                <th scope="col">Total</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => {
                const orderIdStr = order._id ? order._id.slice(-8).toUpperCase() : (order.number || order.id);
                const custName = order.customerName || order.shipping?.name || 'Customer';
                const statusStr = order.orderStatus || order.status || 'pending';
                const totalAmount = Number(order.totalAmount ?? order.total ?? 0);
                
                return (
                  <tr key={order._id || order.id}>
                    <td style={{ fontWeight: '600', fontFamily: 'monospace', fontSize: '0.85rem' }}>{orderIdStr}</td>
                    <td>{custName}</td>
                    <td>
                      <span className={`admin-pill ${statusStr === 'confirmed' || statusStr === 'delivered' ? 'admin-pill--success' : ''}`}>
                        {statusStr}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600', color: '#c2601a' }}>
                      LKR {totalAmount.toLocaleString('en-LK')}
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                );
              })}
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-table-empty">
                    No orders available yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>

        {/* Low Stock Watchlist */}
        <section className="admin-panel">
          <header>
            <h3>Inventory Watchlist</h3>
            <p>Items running low on stock needing replenishment.</p>
          </header>
          {lowStockProducts.length > 0 ? (
            <ul className="admin-list">
              {lowStockProducts.map((product) => (
                <li key={product._id || product.id} style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid rgba(47, 36, 29, 0.06)' }}>
                  <div>
                    <strong style={{ color: '#2f241d' }}>{product.name}</strong>
                    <span style={{ color: '#8a6b52', textTransform: 'capitalize' }}>
                      {product.gender || 'unisex'} · {product.category}
                    </span>
                  </div>
                  <span className="admin-list-value" style={{ color: '#d97706', background: '#fff8e1', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.85rem' }}>
                    {product.stock ?? 0} in stock
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="admin-table-empty" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
              <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🎉</span>
              <p style={{ margin: 0 }}>Inventory levels look healthy right now!</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
