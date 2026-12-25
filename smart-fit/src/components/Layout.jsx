import { Link, NavLink, Outlet } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/men', label: 'Men' },
  { to: '/women', label: 'Women' },
  { to: '/unisex', label: 'Unisex' },
  { to: '/body-profile', label: 'Body Profile' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/cart', label: 'Cart', withBadge: true },
];

const Layout = () => {
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = useMemo(
    () =>
      navLinks.map((link) => ({
        ...link,
        badge: link.withBadge && itemCount > 0 ? itemCount : null,
      })),
    [itemCount]
  );

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand" aria-label="SmartFit home">
          <img src="/images/logo/smartfit logo.png" alt="SmartFit logo" className="brand-logo" />
        </Link>

        <nav className="app-nav" aria-label="Primary">
          {navItems.map(({ to, label, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link--active' : 'nav-link'
              }
            >
              <span>{label}</span>
              {badge && <span className="nav-badge" aria-label={`${badge} items in cart`}>{badge}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="auth-entry">
          {user ? (
            <div className="profile-menu" onMouseLeave={() => setIsMenuOpen(false)}>
              <button type="button" className="profile-trigger" onClick={toggleMenu}>
                Hi, {user.name.split(' ')[0]}
              </button>
              {isMenuOpen && (
                <div className="profile-dropdown">
                  <Link to="/body-profile">My Body Profile</Link>
                  <Link to="/orders">My Orders</Link>
                  <button type="button" onClick={logout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <NavLink to="/login" className="profile-trigger">
                Login
              </NavLink>
              <NavLink to="/register" className="profile-trigger">
                Register
              </NavLink>
            </div>
          )}
        </div>
      </header>

      <main className="app-content">
        <Outlet />
      </main>

      <footer className="app-footer">
        <div className="footer-section">
          <h3>About</h3>
          <p>SmartFit helps you discover outfits tailored to your style with effortless navigation and polished presentation.</p>
        </div>
        <div className="footer-section">
          <h3>Contact</h3>
          <p>Email: hello@smartfit.com</p>
          <p>Phone: +1 (222) 555-0199</p>
        </div>
        <div className="footer-section">
          <h3>Social</h3>
          <div className="social-links">
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">Facebook</a>
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">Instagram</a>
            <a href="https://www.twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
