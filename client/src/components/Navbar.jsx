import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useSettings } from '../context/Settings.jsx';

const LINKS = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/services', 'Services'],
  ['/products', 'Products'],
  ['/contact', 'Contact'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSettings();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);
 useEffect(() => {
  const mediaQuery = window.matchMedia('(min-width: 861px)');

    const handleBreakpointChange = (event) => {
      if (event.matches) setOpen(false);
    };

    mediaQuery.addEventListener('change', handleBreakpointChange);

    return () => mediaQuery.removeEventListener('change', handleBreakpointChange);
  }, []);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-brand" aria-label="SS COMPUTER home">
          <img src="/Logo2.png" alt="SS COMPUTER — Build. Connect. Grow." />
        </Link>
        <nav id="primary-navigation" className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
          ))}
          <a className="btn btn-primary nav-call-mobile" href={`tel:${settings.phone}`}><Icon name="phone" size={18} /> {settings.phone}</a>
        </nav>
        <a className="btn btn-primary nav-call" href={`tel:${settings.phone}`}><Icon name="phone" size={18} /> {settings.phone}</a>
        <button className="nav-toggle" type="button" onClick={() => setOpen((o) => !o)} aria-controls="primary-navigation" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          <Icon name={open ? 'close' : 'menu'} size={26} />
        </button>
      </div>
    </header>
  );
}
