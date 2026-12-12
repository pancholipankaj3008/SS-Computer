import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Icon from '../components/Icon.jsx';
import { when } from './Dashboard.jsx';
import { useToast } from './Toast.jsx';

const TABS = [['', 'All'], ['new', 'New'], ['contacted', 'Contacted'], ['closed', 'Closed']];

export default function Inquiries() {
  const toast = useToast();
  const [f, setF] = useState({ status: '', search: '', page: 1 });
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api.get('/admin/inquiries', { params: f }).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, [f]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const setStatus = async (i, status) => {
    try { await api.patch(`/admin/inquiries/${i._id}`, { status }); load(); } catch (x) { toast(errMsg(x), 'err'); }
  };
  const remove = async (i) => {
    if (!window.confirm(`Delete the inquiry from ${i.name}?`)) return;
    try { await api.delete(`/admin/inquiries/${i._id}`); toast('Inquiry deleted'); load(); } catch (x) { toast(errMsg(x), 'err'); }
  };
  const wa = (i) => {
    const digits = i.phone.replace(/\D/g, '');
    const num = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${num}?text=${encodeURIComponent(`Hello ${i.name}, this is SS COMPUTER regarding your inquiry${i.productName ? ` for ${i.productName}` : ''}.`)}`;
  };

  return (
    <>
      <div className="adm-head"><div><h1>Inquiries</h1><p>Customer requests from product pages and the contact form.</p></div></div>
      <div className="toolbar">
        <div className="tabs" role="tablist">
          {TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={f.status === k} className={f.status === k ? 'on' : ''} onClick={() => setF({ ...f, status: k, page: 1 })}>
              {label}{k && data?.counts?.[k] ? <small>{data.counts[k]}</small> : null}
            </button>
          ))}
        </div>
        <div className="search"><Icon name="search" size={18} /><input placeholder="Search name, phone, product" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value, page: 1 })} /></div>
      </div>
      {err && <div className="alert alert-error">{err}</div>}
      {!data ? <div className="adm-loading">Loading…</div> : data.items.length === 0 ? (
        <div className="empty">No inquiries here yet.</div>
      ) : (
        <ul className="inq-list">
          {data.items.map((i) => (
            <li key={i._id} className={`inq ${i.status === 'new' ? 'is-new' : ''}`}>
              <div className="inq-main">
                <div className="inq-top"><b>{i.name}</b><span className={`status status-${i.status}`}>{i.status}</span><small>{when(i.createdAt)}</small></div>
                <p className="inq-prod">{i.productName || 'General inquiry'}</p>
                {i.message && <p className="inq-msg">{i.message}</p>}
                <div className="inq-contact">
                  <a href={`tel:${i.phone}`}><Icon name="phone" size={16} />{i.phone}</a>
                  {i.email && <a href={`mailto:${i.email}`}><Icon name="mail" size={16} />{i.email}</a>}
                  <a href={wa(i)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} />Reply on WhatsApp</a>
                </div>
              </div>
              <div className="inq-actions">
                <select value={i.status} onChange={(e) => setStatus(i, e.target.value)} aria-label={`Status for ${i.name}`}>
                  <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                </select>
                <button className="icon-btn danger" onClick={() => remove(i)} aria-label={`Delete inquiry from ${i.name}`}><Icon name="trash" size={18} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data?.pages > 1 && (
        <nav className="pager"><button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button><span>Page {data.page} of {data.pages}</span><button disabled={f.page >= data.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button></nav>
      )}
    </>
  );
}
