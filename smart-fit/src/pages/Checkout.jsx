import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CheckoutPage = () => {
  const { items, subtotal } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePayment = async () => {
    if (!form.fullName || !form.email || !form.address || !form.city) {
      setError('Please fill in all required delivery fields.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const formattedProducts = items.map(item => ({
        id: item.id || item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.selectedColorImage || ((item.images && item.images.length > 0) ? item.images[0] : item.image) || '',
        size: item.selectedSize || '',
        color: item.selectedColorName || ''
      }));

      const response = await fetch('http://localhost:5000/api/payment/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          products: formattedProducts,
          customer: form
        })
      });

      const data = await response.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.message || 'Failed to initialize payment session.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during checkout.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <section style={{ padding: '6rem 2rem', textAlign: 'center', background: '#fdfaf6', minHeight: '60vh' }}>
        <h1 style={{ color: '#5e3f2b', fontSize: '2rem', marginBottom: '1rem' }}>Your cart is empty</h1>
        <p style={{ color: '#6f5443', marginBottom: '2rem' }}>You need to add items to your cart before checking out.</p>
        <Link to="/cart" className="btn btn-primary">Return to Cart</Link>
      </section>
    );
  }

  const deliveryFee = 450;
  const total = subtotal + deliveryFee;

  return (
    <section className="checkout-page" style={{ padding: '3rem 1.5rem', background: 'transparent', maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2.5rem', color: '#3f2c22', margin: '0 0 2rem 0' }}>Checkout</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'start' }}>
        
        {/* Customer Information Form */}
        <div style={{ background: '#ffffff', padding: '2.5rem', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.1)', boxShadow: '0 12px 28px rgba(61,42,28,0.04)' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#3f2c22', margin: '0 0 1.5rem 0', borderBottom: '1px solid rgba(94,63,43,0.1)', paddingBottom: '1rem' }}>Delivery Information</h2>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.95rem', color: '#5e3f2b', fontWeight: '500' }}>Full Name *</label>
              <input type="text" name="fullName" value={form.fullName} onChange={handleChange} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' }} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.95rem', color: '#5e3f2b', fontWeight: '500' }}>Email Address *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' }} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.95rem', color: '#5e3f2b', fontWeight: '500' }}>Phone Number</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' }} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.95rem', color: '#5e3f2b', fontWeight: '500' }}>Street Address *</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' }} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.95rem', color: '#5e3f2b', fontWeight: '500' }}>City *</label>
              <input type="text" name="city" value={form.city} onChange={handleChange} required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' }} />
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <aside style={{ background: '#fdfaf6', padding: '2.5rem', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.08)', boxShadow: '0 12px 28px rgba(61,42,28,0.04)', position: 'sticky', top: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', color: '#3f2c22', margin: '0 0 1.5rem 0', borderBottom: '1px solid rgba(94,63,43,0.1)', paddingBottom: '1rem' }}>Order Summary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {items.map(entry => (
              <div key={`${entry.id}-${entry.selectedSize}-${entry.selectedColorName}`} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: '60px', height: '75px', borderRadius: '8px', overflow: 'hidden', background: '#f5f0eb' }}>
                  <img src={entry.selectedColorImage || ((entry.images && entry.images.length > 0) ? entry.images[0] : entry.image)} alt={entry.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 0.2rem 0', color: '#3f2c22', fontSize: '1rem' }}>{entry.name}</h4>
                  <p style={{ margin: '0', fontSize: '0.85rem', color: '#6f5443' }}>
                    {entry.selectedSize && `Size: ${entry.selectedSize}`} {entry.selectedSize && entry.selectedColorName && '| '}
                    {entry.selectedColorName && `Color: ${entry.selectedColorName}`}
                  </p>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: '#6f5443' }}>Qty: {entry.quantity}</p>
                </div>
                <strong style={{ fontSize: '1rem', color: '#c2601a' }}>LKR {((entry.price || 0) * entry.quantity).toLocaleString('en-LK')}</strong>
              </div>
            ))}
          </div>
          
          <div style={{ borderTop: '1px solid rgba(94,63,43,0.1)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6f5443', fontSize: '1rem' }}>
              <span>Subtotal</span>
              <span>LKR {subtotal.toLocaleString('en-LK')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6f5443', fontSize: '1rem' }}>
              <span>Delivery Fee</span>
              <span>LKR {deliveryFee.toLocaleString('en-LK')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(94,63,43,0.1)' }}>
              <strong style={{ fontSize: '1.2rem', color: '#3f2c22' }}>Total</strong>
              <strong style={{ fontSize: '1.5rem', color: '#c2601a' }}>LKR {total.toLocaleString('en-LK')}</strong>
            </div>
          </div>

          {error && <p style={{ color: '#d91111', background: '#fee2e2', padding: '0.8rem', borderRadius: '8px', fontSize: '0.9rem', marginTop: '1.5rem' }}>{error}</p>}
          
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={handlePayment} 
            disabled={loading}
            style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', marginTop: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </button>
        </aside>
      </div>
    </section>
  );
};

export default CheckoutPage;
