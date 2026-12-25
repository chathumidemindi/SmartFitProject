import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';



const CartPage = () => {
  const { items, subtotal, itemCount, setQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (user) {
      navigate('/checkout');
      return;
    }
    localStorage.setItem('redirectAfterAuth', '/checkout');
    navigate('/login');
  };

  return (
    <section className="cart-page" style={{ padding: '2rem 1.5rem', background: 'transparent' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Task 1: Header */}
        <header style={{ marginBottom: '1rem' }}>
          <h1 style={{ fontSize: '2.5rem', color: '#3f2c22', margin: '0 0 0.5rem 0' }}>Your Shopping Cart</h1>
          <p style={{ color: '#6f5443', fontSize: '1.1rem', margin: 0 }}>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </header>

        {/* Task 5: Empty Cart State */}
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fdfaf6', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.1)' }}>
            <h2 style={{ color: '#5e3f2b', marginBottom: '1rem', fontSize: '1.8rem' }}>Your cart is empty</h2>
            <p style={{ color: '#6f5443', marginBottom: '2.5rem', fontSize: '1.1rem' }}>Find your perfect fit with SmartFit.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/women" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem' }}>
                Shop Women
              </Link>
              <Link to="/men" className="btn btn-secondary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem' }}>
                Shop Men
              </Link>
              <Link to="/unisex" className="btn btn-secondary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem' }}>
                Shop Unisex
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
            
            {/* Task 2: Cart Items */}
            <div className="cart-items" style={{ display: 'grid', gap: '1.5rem', flex: '2' }}>
              {items.map((entry) => (
                <article key={`${entry.id}-${entry.selectedSize}-${entry.selectedColorName}`} style={{ display: 'flex', gap: '1.5rem', background: '#ffffff', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(94,63,43,0.08)', boxShadow: '0 8px 24px rgba(61,42,28,0.04)' }}>
                  
                  {/* Product Image */}
                  <div style={{ width: '120px', height: '150px', flexShrink: 0, borderRadius: '12px', overflow: 'hidden', background: '#f5f0eb' }}>
                    {entry.selectedColorImage ? (
                      <img src={entry.selectedColorImage} alt={entry.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : ((entry.images && entry.images.length > 0) ? entry.images[0] : entry.image) ? (
                      <img src={(entry.images && entry.images.length > 0) ? entry.images[0] : entry.image} alt={entry.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%' }} />
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                        <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1.2rem', color: '#3f2c22' }}>{entry.name}</h3>
                        <strong style={{ fontSize: '1.1rem', color: '#c2601a', whiteSpace: 'nowrap' }}>
                          LKR {((entry.price || 0) * entry.quantity).toLocaleString('en-LK')}
                        </strong>
                      </div>
                      <p style={{ margin: '0 0 0.75rem 0', color: '#8a6b52', fontSize: '0.9rem', textTransform: 'capitalize' }}>
                        {entry.gender} · {entry.category || 'Clothing'}
                      </p>
                      
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        {entry.selectedSize && (
                          <span style={{ fontSize: '0.85rem', padding: '0.2rem 0.6rem', background: '#f5f0eb', borderRadius: '6px', color: '#5e3f2b' }}>
                            Size: <strong>{entry.selectedSize}</strong>
                          </span>
                        )}
                        {entry.selectedColorName && (
                          <span style={{ fontSize: '0.85rem', padding: '0.2rem 0.6rem', background: '#f5f0eb', borderRadius: '6px', color: '#5e3f2b', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            Color: <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: entry.selectedColorName, border: '1px solid rgba(0,0,0,0.1)' }}></span> <strong>{entry.selectedColorName}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {/* Quantity Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(94,63,43,0.15)', borderRadius: '8px', overflow: 'hidden' }}>
                        <button
                          type="button"
                          onClick={() => setQuantity(entry.id, Math.max(1, entry.quantity - 1), entry.selectedSize, entry.selectedColorName)}
                          style={{ border: 'none', background: '#fdfaf6', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '1.1rem', color: '#5e3f2b' }}
                          aria-label="Decrease quantity"
                          disabled={entry.quantity <= 1}
                        >
                          -
                        </button>
                        <span style={{ padding: '0 1rem', fontSize: '1rem', fontWeight: '500', color: '#3f2c22' }}>{entry.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(entry.id, entry.quantity + 1, entry.selectedSize, entry.selectedColorName)}
                          style={{ border: 'none', background: '#fdfaf6', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '1.1rem', color: '#5e3f2b' }}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeItem(entry.id, entry.selectedSize, entry.selectedColorName)}
                        style={{ border: 'none', background: 'transparent', color: '#b91c1c', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline', fontWeight: '500' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            
            {/* Task 3: Order Summary Card */}
            <aside style={{ background: '#fdfaf6', padding: '2rem', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.08)', boxShadow: '0 12px 28px rgba(61,42,28,0.04)', flex: '1', position: 'sticky', top: '2rem' }}>
              <h2 style={{ fontSize: '1.4rem', color: '#3f2c22', margin: '0 0 1.5rem 0', borderBottom: '1px solid rgba(94,63,43,0.1)', paddingBottom: '1rem' }}>
                Order Summary
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6f5443', fontSize: '1rem' }}>
                  <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                  <span>LKR {subtotal.toLocaleString('en-LK')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6f5443', fontSize: '1rem' }}>
                  <span>Delivery Fee</span>
                  <span>LKR 450</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1.5rem 0 2rem 0', paddingTop: '1.5rem', borderTop: '1px solid rgba(94,63,43,0.1)' }}>
                <strong style={{ fontSize: '1.2rem', color: '#3f2c22' }}>Total</strong>
                <strong style={{ fontSize: '1.5rem', color: '#c2601a' }}>
                  LKR {(subtotal + 450).toLocaleString('en-LK')}
                </strong>
              </div>
              
              {/* Task 4: Navigation Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button type="button" className="btn btn-primary" onClick={handleCheckout} style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'center' }}>
                  Proceed to Checkout
                </button>
                <Link to="/women" className="btn btn-secondary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', textAlign: 'center', display: 'flex', justifyContent: 'center' }}>
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;
