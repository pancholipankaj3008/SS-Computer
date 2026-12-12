import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('ss_token'));

  useEffect(() => {
    if (!localStorage.getItem('ss_token')) return;
    api.get('/auth/me').then((r) => setAdmin(r.data)).catch(() => localStorage.removeItem('ss_token')).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('ss_token', data.token);
    setAdmin(data.admin);
  };
  const logout = () => {
    localStorage.removeItem('ss_token');
    setAdmin(null);
  };

  return <Ctx.Provider value={{ admin, loading, login, logout }}>{children}</Ctx.Provider>;
}
