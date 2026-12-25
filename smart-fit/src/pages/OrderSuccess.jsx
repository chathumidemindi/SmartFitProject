import { Link, useLocation } from 'react-router-dom';

const OrderSuccessPage = () => {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <section className="order-success">
      <div className="order-card">
        <h1>Order Confirmed</h1>
        <p>Your SmartFit selections are on their way. A confirmation email will arrive shortly.</p>

        {order?.summary && (
          <div className="order-summary">
            <h2>Order Summary</h2>
            <ul>
              {order.summary.map((entry) => (
                <li key={`${entry.id}-${entry.selectedSize ?? 'default'}`}>
                  <span>{entry.name}</span>
                  <span>
                    Qty {entry.quantity}
                    {entry.selectedSize ? ` · Size ${entry.selectedSize}` : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="order-total">Total Paid ${order.total.toFixed(2)}</p>
          </div>
        )}

        <Link className="btn btn-primary" to="/">
          Continue Shopping
        </Link>
      </div>
    </section>
  );
};

export default OrderSuccessPage;
