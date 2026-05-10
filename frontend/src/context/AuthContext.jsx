import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    if (!token || !rawUser) return null;

    try {
      return { token, ...JSON.parse(rawUser) };
    } catch {
      return null;
    }
  });

  const persistUser = (nextUser) => {
    localStorage.setItem('token', nextUser.token);
    localStorage.setItem('user', JSON.stringify({ name: nextUser.name, email: nextUser.email || '' }));
    setUser(nextUser);
  };

  const login = (payload) => {
    const normalized = {
      token: payload.token,
      ...(payload.user || {}),
      name: payload.user?.name || payload.name || 'Admin'
    };
    persistUser(normalized);
  };

  const updateProfile = (updates) => {
    if (!user) return;
    const nextUser = { ...user, ...updates };
    persistUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, logout, updateProfile }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}