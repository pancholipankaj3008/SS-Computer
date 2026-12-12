import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useSettings, waLink } from '../context/Settings.jsx';

export default function Footer() {
  const { settings: s } = useSettings();
  return (
    <>
      <a className="wa-float" href={waLink(s, 'Hello SS COMPUTER, I would like to know more.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <Icon name="whatsapp" size={28} />
      </a>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <img className="footer-brand-logo" src="/Logo1.png" alt="SS COMPUTER — Build. Connect. Grow." />
            <p className="footer-about">Reliable IT and networking solutions for homes, offices and industry. Sales, service and support in Bharuch.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link to="/about">About us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Get in touch</h4>
            <ul className="footer-contact">
              <li><Icon name="phone" size={18} /><a href={`tel:${s.phone}`}>{s.phone}</a></li>
              <li><Icon name="mail" size={18} /><a href={`mailto:${s.email}`}>{s.email}</a></li>
              <li><Icon name="pin" size={18} /><span>{s.address}</span></li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {s.businessName}. All rights reserved.</span>
          {s.gstin && <span>GSTIN {s.gstin}</span>}
        </div>
      </footer>
    </>
  );
}
