import Icon from './Icon.jsx';
import { useSettings, waLink } from '../context/Settings.jsx';

export default function ContactCta() {
  const { settings: s } = useSettings();
  return (
    <section className="x-section">
      <div className="container x-cta">
        <div>
          <h2>Something not working? Call us.</h2>
          <p>A single laptop repair or a full office network, tell us what you need and we reply quickly.</p>
        </div>
        <div className="x-cta-side">
          <a className="x-cta-phone" href={`tel:${s.phone}`}><Icon name="phone" size={30} /> {s.phone}</a>
          <div className="x-actions">
            <a className="x-btn x-btn-wa" href={waLink(s, 'Hello SS COMPUTER, I need some help.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={19} /> WhatsApp</a>
            <a className="x-btn x-btn-ghost" href={`mailto:${s.email}`}><Icon name="mail" size={19} /> Email us</a>
          </div>
        </div>
      </div>
    </section>
  );
}