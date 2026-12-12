import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/Auth.jsx';
import { ToastProvider } from './Toast.jsx';

const NAV = [
  ['/admin', 'Dashboard', 'dashboard', true],
  ['/admin/products', 'Products', 'box'],
  ['/admin/categories', 'Categories', 'tag'],
  ['/admin/inquiries', 'Inquiries', 'inbox'],
  ['/admin/settings', 'Settings', 'settings'],
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.title = 'Admin | SS COMPUTER'; }, []);

  return (
    <ToastProvider>
      <div className="adm">
        <aside className={`adm-side ${open ? 'is-open' : ''}`}>
          <div className="adm-brand">
            <span className="logo-mark">SS</span>
            <span><b>SS COMPUTER</b><small>Admin panel</small></span>
          </div>
          <nav>
            {NAV.map(([to, label, icon, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon name={icon} size={20} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="adm-side-foot">
            <Link to="/" target="_blank"><Icon name="external" size={18} /> View website</Link>
            <button onClick={() => { logout(); nav('/admin/login'); }}><Icon name="logout" size={18} /> Log out</button>
            <small>{admin?.email}</small>
          </div>
        </aside>
        {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}
        <div className="adm-main">
          <header className="adm-top">
            <button className="icon-btn adm-burger" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={24} /></button>
            <span className="adm-top-title">SS COMPUTER admin</span>
          </header>
          <div className="adm-content"><Outlet /></div>
        </div>
      </div>
    </ToastProvider>
  );
}
