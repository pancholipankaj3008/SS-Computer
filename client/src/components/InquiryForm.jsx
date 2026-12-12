import { useState } from 'react';
import api, { errMsg } from '../api.js';
import Icon from './Icon.jsx';
import { useSettings, waLink } from '../context/Settings.jsx';

const EMPTY = { name: '', phone: '', email: '', message: '' };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Enter your name';
  if (!/^[+]?[\d\s-]{8,15}$/.test(v.phone.trim())) e.phone = 'Enter a valid phone number';
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (v.message.length > 1500) e.message = 'Message is too long (max 1500 characters)';
  return e;
}

export default function InquiryForm({ product, onDone }) {
  const { settings } = useSettings();
  const [v, setV] = useState({ ...EMPTY, message: product ? `Hi, I am interested in ${product.name}. Please share details and price.` : '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, done: false, error: '' });

  const set = (k) => (e) => {
    setV((o) => ({ ...o, [k]: e.target.value }));
    if (errors[k]) setErrors((o) => ({ ...o, [k]: undefined }));
  };

  const waText = `Hello SS COMPUTER, I am ${v.name || 'a customer'}${product ? ` and I am interested in "${product.name}"` : ''}.${v.message && !product ? ` ${v.message}` : ''} My number: ${v.phone}`;

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    if (Object.keys(found).length) return;
    setState({ busy: true, done: false, error: '' });
    try {
      await api.post('/inquiries', { ...v, product: product?._id });
      setState({ busy: false, done: true, error: '' });
      onDone?.();
    } catch (err) {
      setState({ busy: false, done: false, error: errMsg(err) });
    }
  };

  if (state.done) {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon"><Icon name="check" size={28} stroke={2.4} /></span>
        <h3>Thank you, we have your inquiry</h3>
        <p>Our team will call you shortly{v.email ? ' or reply by email' : ''}. For a faster reply, message us on WhatsApp.</p>
        <a className="btn btn-whatsapp" href={waLink(settings, waText)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={20} /> Continue on WhatsApp</a>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {product && <p className="form-product">Inquiry for <b>{product.name}</b></p>}
      <div className="form-row">
        <label className="field">
          <span>Your name</span>
          <input value={v.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
          {errors.name && <em>{errors.name}</em>}
        </label>
        <label className="field">
          <span>Phone number</span>
          <input value={v.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} />
          {errors.phone && <em>{errors.phone}</em>}
        </label>
      </div>
      <label className="field">
        <span>Email <small>(optional)</small></span>
        <input type="email" value={v.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
        {errors.email && <em>{errors.email}</em>}
      </label>
      <label className="field">
        <span>Message</span>
        <textarea rows="4" value={v.message} onChange={set('message')} placeholder="Tell us what you need" aria-invalid={!!errors.message} />
        {errors.message && <em>{errors.message}</em>}
      </label>
      {state.error && <div className="alert alert-error" role="alert">{state.error}</div>}
      <div className="form-actions">
        <button className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send inquiry'}</button>
        <a className="btn btn-whatsapp-outline" href={waLink(settings, waText)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={20} /> WhatsApp</a>
      </div>
    </form>
  );
}
