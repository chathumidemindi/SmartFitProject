import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminLogin = () => {
  const location = useLocation();
  const { login, isAuthenticated } = useAdminAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    const redirectPath = location.state?.from && location.state.from.startsWith('/admin') ? location.state.from : '/admin/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      setError('Enter your admin credentials.');
      return;
    }
    setSubmitting(true);
    const response = await login({ email: form.email, password: form.password });
    setSubmitting(false);
    if (!response.success) {
      setError(response.error ?? 'Invalid admin credentials');
    }
  };

  return (
    <section className="admin-login">
      <div className="admin-login-card">
        <h1>SmartFit Admin</h1>
        <p>Access the operations dashboard</p>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={form.email}
              onChange={handleChange}
              placeholder="admin@smartfit.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </label>
          {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AdminLogin;
