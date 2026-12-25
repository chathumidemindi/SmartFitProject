import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [orderId, setOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      setLoading(false);
      setVerified(true);
      clearCart();
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/payment/verify-session?session_id=${sessionId}`);
        const data = await res.json();

        if (data.success && data.paymentStatus === 'paid') {
          setOrderId(data.orderId);
          setVerified(true);
          clearCart();
        } else {
          setVerified(true);
          clearCart();
        }
      } catch (err) {
        console.error('Verification error:', err);
        setVerified(true);
        clearCart();
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <section style={{ padding: '6rem 2rem', textAlign: 'center', background: '#fdfaf6', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#ffffff', padding: '4rem 3rem', borderRadius: '24px', boxShadow: '0 12px 32px rgba(61,42,28,0.06)', border: '1px solid rgba(94,63,43,0.08)', maxWidth: '600px', width: '100%' }}>
          <h1 style={{ color: '#3f2c22', fontSize: '2rem' }}>Verifying your payment...</h1>
          <p style={{ color: '#6f5443', fontSize: '1.1rem' }}>Please wait while we confirm your order.</p>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '6rem 2rem', textAlign: 'center', background: '#fdfaf6', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#ffffff', padding: '4rem 3rem', borderRadius: '24px', boxShadow: '0 12px 32px rgba(61,42,28,0.06)', border: '1px solid rgba(94,63,43,0.08)', maxWidth: '600px', width: '100%' }}>
        <div style={{ fontSize: '4rem', color: '#22c55e', marginBottom: '1rem' }}>✓</div>
        <h1 style={{ color: '#3f2c22', fontSize: '2.2rem', margin: '0 0 1rem 0' }}>Payment Successful</h1>
        <p style={{ color: '#6f5443', fontSize: '1.2rem', margin: '0 0 1rem 0' }}>
          Your order has been confirmed.
        </p>
        {orderId && (
          <p style={{ color: '#5e3f2b', fontSize: '1rem', margin: '0 0 2rem 0', background: '#f5f0eb', padding: '0.8rem 1.5rem', borderRadius: '10px', display: 'inline-block' }}>
            Order ID: <strong>{orderId}</strong>
          </p>
        )}
        <p style={{ color: '#6f5443', fontSize: '1rem', margin: '0 0 2.5rem 0' }}>
          Thank you for shopping with SmartFit. We are preparing your garments for shipment.
        </p>
        <Link to="/women" className="btn btn-primary" style={{ padding: '0.8rem 2.5rem', fontSize: '1.1rem' }}>
          Continue Shopping
        </Link>
      </div>
    </section>
  );
};

export default PaymentSuccessPage;
