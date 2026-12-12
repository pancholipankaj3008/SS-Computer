import { useState } from 'react';
import api, { errMsg } from '../api.js';
import { useSettings } from '../context/Settings.jsx';
import { useToast } from './Toast.jsx';

export default function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const toast = useToast();
  const [v, setV] = useState({ ...settings });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwErr, setPwErr] = useState('');

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    if (!/^[+]?[\d\s-]{8,15}$/.test(v.phone)) return setErr('Enter a valid phone number');
    if (!/^\d{10,15}$/.test(v.whatsapp)) return setErr('WhatsApp number must be digits only with country code, e.g. 917990739620');
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return setErr('Enter a valid email');
    if (!v.address.trim()) return setErr('Address is required');
    setBusy(true);
    try {
      const { data } = await api.put('/settings', v);
      setSettings(data);
      toast('Contact details updated');
    } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setPwErr('');
    if (pw.newPassword.length < 8) return setPwErr('New password must be at least 8 characters');
    try {
      await api.put('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast('Password changed');
    } catch (x) { setPwErr(errMsg(x)); }
  };

  return (
    <>
      <div className="adm-head"><div><h1>Settings</h1><p>These details appear in the website header, footer and contact page.</p></div></div>
      <form className="panel form" onSubmit={save} noValidate>
        <h2>Contact details</h2>
        <div className="form-row">
          <label className="field"><span>Phone</span><input value={v.phone} onChange={set('phone')} inputMode="tel" /></label>
          <label className="field"><span>WhatsApp number <small>(with country code, digits only)</small></span><input value={v.whatsapp} onChange={set('whatsapp')} inputMode="numeric" /></label>
        </div>
        <div className="form-row">
          <label className="field"><span>Email</span><input type="email" value={v.email} onChange={set('email')} /></label>
          <label className="field"><span>GSTIN</span><input value={v.gstin} onChange={set('gstin')} /></label>
        </div>
        <label className="field"><span>Address</span><textarea rows="3" value={v.address} onChange={set('address')} /></label>
        <label className="field"><span>Opening hours <small>(optional)</small></span><input value={v.hours} onChange={set('hours')} placeholder="e.g. Mon to Sat, 10:00 AM to 8:00 PM" /></label>
        <label className="field"><span>Google Maps embed link</span><input value={v.mapEmbed} onChange={set('mapEmbed')} /><small className="muted">On Google Maps choose Share, then Embed a map, and copy the src link from the code.</small></label>
        {err && <div className="alert alert-error" role="alert">{err}</div>}
        <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
      </form>

      <form className="panel form" onSubmit={changePw} noValidate style={{ marginTop: 24 }}>
        <h2>Change password</h2>
        <div className="form-row">
          <label className="field"><span>Current password</span><input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
          <label className="field"><span>New password</span><input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
        </div>
        {pwErr && <div className="alert alert-error" role="alert">{pwErr}</div>}
        <div className="form-actions"><button className="btn btn-outline">Update password</button></div>
      </form>
    </>
  );
}
