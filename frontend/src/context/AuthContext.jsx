import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('skill-swap-token');

    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then(r => setUser(r.data.user))
      .catch(() => localStorage.removeItem('skill-swap-token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);

    localStorage.setItem('skill-swap-token', data.token);
    setUser(data.user);

    return data.user;
  };

  const register = async (values) => {
    const { data } = await api.post('/auth/register', values);

    localStorage.setItem('skill-swap-token', data.token);
    setUser(data.user);

    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('skill-swap-token');
    disconnectSocket();
    setUser(null);
  };

  const refresh = async () => {
    const { data } = await api.get('/auth/me');

    setUser(data.user);

    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refresh, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);