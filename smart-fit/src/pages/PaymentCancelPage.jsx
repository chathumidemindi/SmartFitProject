import { Link } from 'react-router-dom';

const PaymentCancelPage = () => {
  return (
    <section style={{ padding: '6rem 2rem', textAlign: 'center', background: '#fdfaf6', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#ffffff', padding: '4rem 3rem', borderRadius: '24px', boxShadow: '0 12px 32px rgba(61,42,28,0.06)', border: '1px solid rgba(94,63,43,0.08)', maxWidth: '600px', width: '100%' }}>
        <div style={{ fontSize: '4rem', color: '#f87171', marginBottom: '1rem' }}>✗</div>
        <h1 style={{ color: '#3f2c22', fontSize: '2.2rem', margin: '0 0 1rem 0' }}>Payment Cancelled</h1>
        <p style={{ color: '#6f5443', fontSize: '1.2rem', margin: '0 0 2.5rem 0' }}>
          Your order was not completed. You can safely return to your cart and try again.
        </p>
        <Link to="/cart" className="btn btn-secondary" style={{ padding: '0.8rem 2.5rem', fontSize: '1.1rem' }}>
          Return to Cart
        </Link>
      </div>
    </section>
  );
};

export default PaymentCancelPage;
