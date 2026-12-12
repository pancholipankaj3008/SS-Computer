import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';
const api = axios.create({ baseURL: `${BASE}/api` });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('ss_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    const onAdmin = window.location.pathname.startsWith('/admin');
    const isLogin = e.config?.url?.includes('/auth/login');
    if (e.response?.status === 401 && onAdmin && !isLogin) {
      localStorage.removeItem('ss_token');
      window.location.replace('/admin/login');
    }
    return Promise.reject(e);
  }
);

export const errMsg = (e) => e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection' : e?.message) || 'Something went wrong';
export const imgUrl = (p) => (!p ? null : p.startsWith('http') ? p : `${BASE}${p}`);
export const money = (n) => (n || n === 0 ? `₹${Number(n).toLocaleString('en-IN')}` : null);
export default api;
