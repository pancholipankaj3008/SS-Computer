import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import Icon from '../components/Icon.jsx';

const day = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' });
export const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setErr(errMsg(e))); }, []);

  if (err) return <div className="alert alert-error">{err}</div>;
  if (!s) return <div className="adm-loading">Loading dashboard…</div>;

  const max = Math.max(1, ...s.last7.map((d) => d.count));
  const cards = [
    ['Products', s.products, `${s.activeProducts} visible on site`, 'box', '/admin/products'],
    ['Categories', s.categories, 'Product groups', 'tag', '/admin/categories'],
    ['Inquiries', s.inquiries, 'All time', 'inbox', '/admin/inquiries'],
    ['New inquiries', s.newInquiries, 'Waiting for a reply', 'phone', '/admin/inquiries'],
  ];

  return (
    <>
      <div className="adm-head"><div><h1>Dashboard</h1><p>A quick look at your catalogue and customer inquiries.</p></div><Link to="/admin/products/new" className="btn btn-primary"><Icon name="plus" size={18} /> Add product</Link></div>
      <div className="stats">
        {cards.map(([label, n, sub, icon, to]) => (
          <Link key={label} to={to} className={`stat ${label === 'New inquiries' && n ? 'stat-hot' : ''}`}>
            <span className="stat-icon"><Icon name={icon} size={22} /></span>
            <b>{n}</b><span>{label}</span><small>{sub}</small>
          </Link>
        ))}
      </div>
      <div className="adm-two">
        <section className="panel">
          <h2>Inquiries, last 7 days</h2>
          <div className="bars" role="img" aria-label="Inquiries per day for the last 7 days">
            {s.last7.map((d) => (
              <div key={d.date} className="bar">
                <span className="bar-n">{d.count}</span>
                <i style={{ height: `${(d.count / max) * 100}%` }} />
                <small>{day(d.date)}</small>
              </div>
            ))}
          </div>
          {s.topProducts.length > 0 && (
            <>
              <h3>Most inquired products</h3>
              <ol className="top">{s.topProducts.map((t) => <li key={t.name}><span>{t.name}</span><b>{t.count}</b></li>)}</ol>
            </>
          )}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Recent inquiries</h2><Link to="/admin/inquiries" className="link-arrow">View all</Link></div>
          {s.recent.length === 0 ? <p className="muted">No inquiries yet. They will show up here as customers write in.</p> : (
            <ul className="recent">
              {s.recent.map((i) => (
                <li key={i._id}>
                  <div><b>{i.name}</b><span>{i.productName || 'General inquiry'}</span></div>
                  <div><span className={`status status-${i.status}`}>{i.status}</span><small>{when(i.createdAt)}</small></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
