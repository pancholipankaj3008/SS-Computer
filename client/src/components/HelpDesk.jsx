import { useState } from 'react';
import Icon from './Icon.jsx';
import { useSettings, waLink } from '../context/Settings.jsx';
import { SERVICES } from '../data/content.js';

// Hero ka main hissa: visitor apni problem chunta hai, WhatsApp message ready ho jata hai.
export default function HelpDesk() {
  const { settings: s } = useSettings();
  const [pick, setPick] = useState(SERVICES[0]?.title);
  const msg = `Hello SS COMPUTER, I need help with: ${pick}`;

  return (
    <aside className="x-desk" aria-labelledby="desk-title">
      <h2 id="desk-title">What do you need help with?</h2>
      <div className="x-chips" role="radiogroup" aria-label="Choose a service">
        {SERVICES.slice(0, 8).map((sv) => (
          <button
            key={sv.title}
            type="button"
            role="radio"
            aria-checked={pick === sv.title}
            className="x-chip"
            onClick={() => setPick(sv.title)}
          >
            <Icon name={sv.icon} size={18} /> {sv.title}
          </button>
        ))}
      </div>
      <p className="x-desk-msg">“{msg}”</p>
      <a className="x-btn x-btn-wa x-btn-block" href={waLink(s, msg)} target="_blank" rel="noreferrer">
        <Icon name="whatsapp" size={20} /> Send on WhatsApp
      </a>
      <a className="x-desk-call" href={`tel:${s.phone}`}>
        <Icon name="phone" size={17} /> Or call {s.phone}
      </a>
    </aside>
  );
}