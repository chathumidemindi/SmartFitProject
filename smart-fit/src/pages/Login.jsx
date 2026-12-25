import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { user, login, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '' });
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name || !form.email) {
      setError('Please provide both name and email.');
      return;
    }
    setError('');
    login({ name: form.name, email: form.email });
    
    const savedRoute = localStorage.getItem('redirectAfterAuth');
    if (savedRoute) {
      localStorage.removeItem('redirectAfterAuth');
      navigate(savedRoute);
    } else {
      navigate('/');
    }
  };

  return (
    <section className="login">
      <header className="catalog-header">
        <h1>Sign In</h1>
        <p>Welcome back! Sign in to continue your SmartFit journey.</p>
      </header>
      {user ? (
        <div className="login-status">
          <p>Welcome back, {user.name}.</p>
          <div className="login-status-actions">
            <button type="button" className="btn btn-primary" onClick={() => {
              const savedRoute = localStorage.getItem('redirectAfterAuth');
              if (savedRoute) {
                localStorage.removeItem('redirectAfterAuth');
                navigate(savedRoute);
              } else {
                navigate('/');
              }
            }}>
              Continue
            </button>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Sign Out
            </button>
          </div>
        </div>
      ) : (
        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Registered name"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="Registered email"
              required
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="login-actions">
            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </div>
          <p style={{ marginTop: '1.5rem', textAlign: 'center', color: '#6f5443' }}>
            New to SmartFit? <Link to="/register" style={{ color: '#c2601a', fontWeight: '500' }}>Register here</Link>
          </p>
        </form>
      )}
    </section>
  );
};

export default LoginPage;
