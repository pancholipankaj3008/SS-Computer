import PageHeader from '../components/PageHeader.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import { useTitle } from '../hooks.js';
import { useSettings, waLink } from '../context/Settings.jsx';

export default function Contact() {
  useTitle('Contact us');
  const { settings: s } = useSettings();
  const items = [
    ['phone', 'Call us', s.phone, `tel:${s.phone}`],
    ['whatsapp', 'WhatsApp', `+${s.whatsapp}`, waLink(s, 'Hello SS COMPUTER')],
    ['mail', 'Email', s.email, `mailto:${s.email}`],
  ];
  return (
    <>
      <PageHeader title="Contact us" text="Call, message or visit the shop. We are happy to help." crumbs={[[null, 'Contact']]} />
      <section className="section">
        <div className="container contact-grid">
          <div>
            <div className="contact-cards">
              {items.map(([icon, label, value, href]) => (
                <a key={label} className="contact-card" href={href} target={icon === 'whatsapp' ? '_blank' : undefined} rel="noreferrer">
                  <span className="svc-icon"><Icon name={icon} size={24} /></span>
                  <span><small>{label}</small><b>{value}</b></span>
                </a>
              ))}
              <div className="contact-card">
                <span className="svc-icon"><Icon name="pin" size={24} /></span>
                <span><small>Visit us</small><b>{s.address}</b></span>
              </div>
              {s.hours && (
                <div className="contact-card">
                  <span className="svc-icon"><Icon name="clock" size={24} /></span>
                  <span><small>Opening hours</small><b>{s.hours}</b></span>
                </div>
              )}
            </div>
          </div>
          <div className="form-card">
            <h2 className="h-sm">Send us an inquiry</h2>
            <InquiryForm />
          </div>
        </div>
        <div className="container map-wrap">
          {s.mapEmbed && <iframe title="SS COMPUTER location on Google Maps" src={s.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
        </div>
      </section>
    </>
  );
}
