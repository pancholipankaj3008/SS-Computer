import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import { useTitle } from '../hooks.js';
import { SERVICES, BRANDS, WHY, AMC_POINTS } from '../data/content.js';
import Icon from '../components/Icon.jsx';
import HelpDesk from '../components/HelpDesk.jsx';
import SectionHead from '../components/SectionHead.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ContactCta from '../components/ContactCta.jsx';
import '../styles/home.css';

export default function Home() {
  useTitle('');
  const [products, setProducts] = useState(null);

  useEffect(() => {
    api.get('/products', { params: { featured: true, limit: 4 } })
      .then(async (r) => {
        if (r.data.items.length) return setProducts(r.data.items);
        const all = await api.get('/products', { params: { limit: 4 } });
        setProducts(all.data.items);
      })
      .catch(() => setProducts([]));
  }, []);

  return (
    <>
      {/* HERO: headline + help desk */}
      <section className="x-hero">
        <div className="container x-hero-inner">
          <div className="x-hero-copy">
            <p className="x-kicker"><span className="x-dot" /> Sales, service and support in Bharuch</p>
            <h1>Computers, CCTV and networks that just keep working.</h1>
            <p className="x-hero-sub">
              SS COMPUTER supplies, installs and maintains the technology your home, office
              and factory depend on, and fixes it fast when it breaks.
            </p>
            <div className="x-actions">
              <Link to="/products" className="x-btn x-btn-royal">Browse products</Link>
              <Link to="/services" className="x-btn x-btn-line">See all services</Link>
            </div>
          </div>
          <HelpDesk />
        </div>
      </section>

      {/* WHY strip */}
      <section className="x-why-strip">
        <ul className="container x-why">
          {WHY.map((w) => (
            <li key={w}><Icon name="check" size={17} stroke={2.6} />{w}</li>
          ))}
        </ul>
      </section>

      {/* SERVICES IN FOCUS */}
      <section className="x-photo-section">
        <div className="container">
          <div className="x-photo-heading">
            <div>
              <p className="x-photo-eyebrow">Technology, taken care of</p>
              <h2 className="x-h2">The right support for every setup.</h2>
            </div>
            <p>From a laptop that needs attention to a complete office network, our team can help you get it sorted.</p>
          </div>
          <div className="x-photo-grid">
            <Link to="/services" className="x-photo-card x-photo-card-large">
              <img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85" alt="Laptop ready for everyday work" loading="lazy" />
              <span className="x-photo-caption"><small>COMPUTERS &amp; LAPTOPS</small><b>Sales, repair and upgrades</b><span>Explore computer services <Icon name="arrow" size={18} /></span></span>
            </Link>
            <Link to="/services" className="x-photo-card">
              <img src="https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=900&q=85" alt="Modern security camera system" loading="lazy" />
              <span className="x-photo-caption"><small>SECURITY</small><b>CCTV installed right</b><span>Explore CCTV services <Icon name="arrow" size={18} /></span></span>
            </Link>
            <Link to="/services" className="x-photo-card">
              <img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85" alt="Network and server equipment" loading="lazy" />
              <span className="x-photo-caption"><small>NETWORKING</small><b>Reliable business networks</b><span>Explore network services <Icon name="arrow" size={18} /></span></span>
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="x-section">
        <div className="container x-svc-wrap">
          <div className="x-svc-side">
            <h2 className="x-h2">What we do</h2>
            <p className="x-lead">Supply, setup, repair and yearly care for every system in your building.</p>
            <Link to="/services" className="x-link">All services <Icon name="arrow" size={18} /></Link>
          </div>
          <ul className="x-svc-list">
            {SERVICES.slice(0, 6).map((sv) => <ServiceCard key={sv.title} {...sv} />)}
          </ul>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="x-section x-tint">
        <div className="container">
          <SectionHead
            title="Featured products"
            text="Popular picks from our range. Ask us for the latest price and stock."
            action={<Link to="/products" className="x-link">All products <Icon name="arrow" size={18} /></Link>}
          />
          {products === null ? (
            <div className="x-grid-4">{[0, 1, 2, 3].map((i) => <div key={i} className="x-skel" />)}</div>
          ) : products.length ? (
            <div className="x-grid-4">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          ) : (
            <div className="x-empty">
              Products are being added. <Link to="/contact">Contact us</Link> for the current range.
            </div>
          )}
        </div>
      </section>

      {/* AMC */}
      <section className="x-section">
        <div className="container x-amc">
          <div className="x-amc-copy">
            <p className="x-amc-tag"><Icon name="shield" size={20} /> Annual Maintenance Contract</p>
            <h2>One yearly contract. We look after everything.</h2>
          </div>
          <ul>
            {AMC_POINTS.map((p) => <li key={p}><Icon name="check" size={18} stroke={2.6} />{p}</li>)}
          </ul>
          <Link to="/contact" className="x-btn x-btn-sky x-amc-button">Ask about AMC</Link>
        </div>
      </section>

      {/* BRANDS */}
      <section className="x-brands-band">
        <div className="container">
          <div className="x-brands-heading">
            <span>Brands we work with</span>
            <h2 className="x-brands-title">Genuine products from brands you know</h2>
            <p>Trusted names for dependable technology, backed by local support.</p>
          </div>
          <ul className="x-brands">{BRANDS.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
