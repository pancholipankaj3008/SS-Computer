import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api.js';

// Fallback values keep the site usable even if the API is slow or offline
export const FALLBACK = {
  businessName: 'SS COMPUTER',
  tagline: 'Build. Connect. Grow.',
  phone: '7990739620',
  whatsapp: '917990739620',
  email: 'sscomputer7337@gmail.com',
  address: 'Shop Number 102, Orchit Complex, Dr Minhaj Hospital Ke Upper, Manubar Chokdi, Bharuch, Gujarat 392001',
  gstin: '24GABPP4292J1ZE',
  hours: '',
  mapEmbed: 'https://www.google.com/maps?q=Orchit+Complex+Manubar+Chokdi+Bharuch+Gujarat&output=embed',
};

const Ctx = createContext({ settings: FALLBACK, setSettings: () => {} });
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK);
  useEffect(() => {
    api.get('/settings').then((r) => setSettings({ ...FALLBACK, ...r.data })).catch(() => {});
  }, []);
  return <Ctx.Provider value={{ settings, setSettings }}>{children}</Ctx.Provider>;
}

export const waLink = (settings, text) => `https://wa.me/${settings.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
