import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ROLE_KEY = 'userRole';
const ADMIN_CREDENTIALS = {
  email: 'admin@smartfit.com',
  password: 'SmartFit@123',
  name: 'SmartFit Admin',
  role: 'admin',
};

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    const storedRole = window.localStorage.getItem(ROLE_KEY);
    if (storedRole === ADMIN_CREDENTIALS.role) {
      return { email: ADMIN_CREDENTIALS.email, name: ADMIN_CREDENTIALS.name, role: ADMIN_CREDENTIALS.role };
    }
    return null;
  });

  const login = useCallback(async ({ email, password }) => {
    // NOTE: Frontend-only admin auth placeholder until backend integration is ready.
    if (email.trim().toLowerCase() === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      window.localStorage.setItem(ROLE_KEY, ADMIN_CREDENTIALS.role);
      setAdmin({ email: ADMIN_CREDENTIALS.email, name: ADMIN_CREDENTIALS.name, role: ADMIN_CREDENTIALS.role });
      return { success: true };
    }
    return { success: false, error: 'Invalid admin credentials' };
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(ROLE_KEY);
    setAdmin(null);
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      login,
      logout,
    }),
    [admin, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
