import { createContext, useContext, useEffect, useState } from 'react';
import { login as loginApi, signup as signupApi } from '../services/authService';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('mindbuddy_token'));
  const [user, setUser] = useState(() => {
    const userJson = localStorage.getItem('mindbuddy_user');
    const init = userJson ? JSON.parse(userJson) : null;
    if (!init) return null;
    return {
      ...init,
      isPremium: typeof init.isPremium === 'boolean' ? init.isPremium : String(init.email || '').includes('premium') || String(init.email || '').includes('pro')
    };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('mindbuddy_token', token);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      localStorage.removeItem('mindbuddy_token');
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('mindbuddy_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('mindbuddy_user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const payload = await loginApi(email, password);
      const isPremium = email.toLowerCase().includes('premium') || email.toLowerCase().includes('pro');
      setToken(payload.token);
      setUser({ email, id: payload.userId, isPremium });
      return payload;
    } catch (err) {
      setError(err?.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const payload = await signupApi(name, email, password);
      // auto-grant premium for specific business rule or early access
      const isPremium = email.toLowerCase().includes('premium') || email.toLowerCase().includes('pro');
      setUser({ email, id: payload.userId, isPremium });
      return payload;
    } catch (err) {
      setError(err?.message || 'Signup failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
