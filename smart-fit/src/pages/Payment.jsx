import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const PaymentPage = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState({
    cardNumber: '',
    expiry: '',
    cvc: '',
  });
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <section className="cart">
        <div className="empty-state">
          <p>Your cart is empty. Add items before proceeding to payment.</p>
          <Link to="/men" className="btn btn-secondary">
            Return to Shop
          </Link>
        </div>
      </section>
    );
  }

  const handleChange = (field, value) => setPayment((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!payment.cardNumber || !payment.expiry || !payment.cvc) {
      setError('Please complete the card details to continue.');
      return;
    }
    setError('');

    const orderPayload = {
      summary: items.map((entry) => ({
        id: entry.id,
        name: entry.name,
        quantity: entry.quantity,
        selectedSize: entry.selectedSize,
      })),
      total: subtotal,
    };
    clearCart();
    navigate('/order-success', { state: { order: orderPayload } });
  };

  return (
    <section className="payment">
      <header className="catalog-header">
        <h1>Payment</h1>
        <p>Select a demo payment option to confirm your order. No real transactions occur.</p>
      </header>
      <div className="payment-layout">
        <form className="payment-form" onSubmit={handleSubmit}>
          <label>
            Card Number
            <input
              type="text"
              value={payment.cardNumber}
              onChange={(event) => handleChange('cardNumber', event.target.value)}
              placeholder="4242 4242 4242 4242"
            />
          </label>
          <div className="form-row">
            <label>
              Expiry
              <input
                type="text"
                value={payment.expiry}
                onChange={(event) => handleChange('expiry', event.target.value)}
                placeholder="02/28"
              />
            </label>
            <label>
              CVV
              <input
                type="text"
                value={payment.cvc}
                onChange={(event) => handleChange('cvc', event.target.value)}
                placeholder="123"
              />
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary">
            Confirm Payment
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Order Value</h2>
          <p>Total due LKR {subtotal.toLocaleString('en-LK')}</p>
          <p className="payment-note">Your selections are summarized for reference only.</p>
        </aside>
      </div>
    </section>
  );
};

export default PaymentPage;
