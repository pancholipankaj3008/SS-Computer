import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Auth.jsx';
import { errMsg } from '../api.js';
import Icon from '../components/Icon.jsx';

export default function Login() {
  const { admin, login } = useAuth();
  const nav = useNavigate();
  const [v, setV] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!v.email || !v.password) return setErr('Enter your email and password');
    setBusy(true); setErr('');
    try {
      await login(v.email, v.password);
      nav('/admin', { replace: true });
    } catch (x) {
      setErr(errMsg(x));
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit} noValidate>
        <span className="logo-mark big">SS</span>
        <h1>Admin login</h1>
        <p>Sign in to manage products, inquiries and contact details.</p>
        <label className="field"><span>Email</span><input type="email" autoComplete="username" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoFocus /></label>
        <label className="field"><span>Password</span><input type="password" autoComplete="current-password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></label>
        {err && <div className="alert alert-error" role="alert">{err}</div>}
        <button className="btn btn-primary btn-block" disabled={busy}><Icon name="lock" size={18} /> {busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
