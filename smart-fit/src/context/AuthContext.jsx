import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const BODY_PROFILE_KEY = 'smartfit_body_profile';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [bodyProfile, setBodyProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(BODY_PROFILE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const updateBodyProfile = (profile) => {
    setBodyProfile(profile);
    try {
      if (profile) {
        localStorage.setItem(BODY_PROFILE_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(BODY_PROFILE_KEY);
      }
    } catch (e) {
      console.error('Failed to persist body profile to localStorage:', e);
    }
  };

  const actions = useMemo(
    () => ({
      login: (payload) => setUser(payload),
      logout: () => setUser(null),
      updateBodyProfile,
    }),
    []
  );

  const value = useMemo(
    () => ({ user, bodyProfile, ...actions }),
    [user, bodyProfile, actions]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
