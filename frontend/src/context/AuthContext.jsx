import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../services/authService';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nettworkk_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('nettworkk_token');
      if (storedToken) {
        try {
          const res = await getMe();
          setUser(res.data.data);
          setToken(storedToken);
        } catch {
          localStorage.removeItem('nettworkk_token');
          localStorage.removeItem('nettworkk_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('nettworkk_token', newToken);
    localStorage.setItem('nettworkk_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('nettworkk_token');
    localStorage.removeItem('nettworkk_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser((prev) => ({ ...prev, ...userData }));
    localStorage.setItem('nettworkk_user', JSON.stringify({ ...user, ...userData }));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isAuthenticated: !!token && !!user, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;
