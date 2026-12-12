import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import ContactCta from '../components/ContactCta.jsx';
import Icon from '../components/Icon.jsx';
import { WHY } from '../data/content.js';
import { useTitle } from '../hooks.js';
import { useSettings } from '../context/Settings.jsx';

const OFFERS = [
  ['laptop', 'Sales and repair', 'Computers, laptops, printers and accessories, with repair and upgrades in-house.'],
  ['cctv', 'Security', 'CCTV cameras and recorders, installed, configured and ready for remote viewing.'],
  ['network', 'Networks', 'LAN, fiber optic and structured cabling for offices and industrial sites.'],
  ['shield', 'Ongoing care', 'AMC plans that keep your systems healthy, with quick service when you need it.'],
];

export default function About() {
  useTitle('About us');
  const { settings: s } = useSettings();
  return (
    <>
      <PageHeader title="About SS COMPUTER" text="Reliable IT and networking solutions: sales, service and support." crumbs={[[null, 'About']]} />
      <section className="section">
        <div className="container about-grid">
          <div className="prose">
            <h2>A local IT partner for homes, offices and industry</h2>
            <p>SS COMPUTER provides complete IT and security solutions for your home, office and industry. We supply quality products, install them professionally and stand behind them with reliable technical support.</p>
            <p>Our work covers computer and laptop sales and repair, CCTV installation and configuration, networking and structured cabling, LAN and fiber optic networks, server and rack installation, printers, storage and memory upgrades, industrial networking and walkie talkie solutions.</p>
            <p>We work with trusted brands including CP PLUS, Hikvision, Dahua, HP, Dell, Cisco, Aruba, Belden and CommScope, so you get dependable equipment and a single team to call when you need help.</p>
            <p>You can visit us at {s.address}</p>
            <Link to="/contact" className="btn btn-primary">Visit or contact us</Link>
          </div>
          <aside className="why-card">
            <h3>Why choose SS COMPUTER</h3>
            <ul className="why">
              {WHY.map((w) => <li key={w}><span><Icon name="check" size={16} stroke={2.6} /></span>{w}</li>)}
            </ul>
          </aside>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <div className="grid grid-4">
            {OFFERS.map(([icon, t, d]) => (
              <article key={t} className="svc"><span className="svc-icon"><Icon name={icon} size={26} /></span><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>
      <ContactCta />
    </>
  );
}
