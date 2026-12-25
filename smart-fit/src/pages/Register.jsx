import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Please provide name, email, and password.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      
      if (data.success) {
        // Automatically log them in on successful registration
        login(data.user);
        
        const savedRoute = localStorage.getItem('redirectAfterAuth');
        if (savedRoute) {
          localStorage.removeItem('redirectAfterAuth');
          navigate(savedRoute);
        } else {
          navigate('/');
        }
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login">
      <header className="catalog-header">
        <h1>Create Account</h1>
        <p>Join SmartFit and discover personalized fashion tailored for you.</p>
      </header>
      
      <form className="login-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            type="text"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Your full name"
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="you@example.com"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Create a password"
            required
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="login-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </div>
        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: '#6f5443' }}>
          Already have an account? <Link to="/login" style={{ color: '#c2601a', fontWeight: '500' }}>Sign in here</Link>
        </p>
      </form>
    </section>
  );
};

export default RegisterPage;
