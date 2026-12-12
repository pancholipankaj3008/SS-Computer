import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg, imgUrl, money } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useToast } from './Toast.jsx';

export default function AdminProducts() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({ search: '', category: '', page: 1 });
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api.get('/admin/products', { params: { ...f, limit: 10 } }).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, [f]);
  useEffect(load, [load]);
  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)); }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This also removes its images.`)) return;
    try { await api.delete(`/admin/products/${p._id}`); toast('Product deleted'); load(); } catch (e) { toast(errMsg(e), 'err'); }
  };

  return (
    <>
      <div className="adm-head"><div><h1>Products</h1><p>Add, edit or remove items shown on the website.</p></div><Link to="/admin/products/new" className="btn btn-primary"><Icon name="plus" size={18} /> Add product</Link></div>
      <div className="toolbar">
        <div className="search"><Icon name="search" size={18} /><input placeholder="Search products" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value, page: 1 })} /></div>
        <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })} aria-label="Category">
          <option value="">All categories</option>
          {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      {err && <div className="alert alert-error">{err}</div>}
      {!data ? <div className="adm-loading">Loading…</div> : data.items.length === 0 ? (
        <div className="empty">No products found. <Link to="/admin/products/new" className="link-arrow">Add your first product</Link></div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Product</th><th>Category</th><th>Brand</th><th>Price</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p._id}>
                  <td><div className="cell-prod">{p.images[0] ? <img src={imgUrl(p.images[0])} alt="" /> : <span className="thumb-ph"><Icon name="image" size={18} /></span>}<b>{p.name}</b></div></td>
                  <td>{p.category?.name}</td>
                  <td>{p.brand || '-'}</td>
                  <td>{money(p.price) || '-'}</td>
                  <td>
                    <span className={`status ${p.active ? 'status-contacted' : 'status-closed'}`}>{p.active ? 'Visible' : 'Hidden'}</span>
                    {p.featured && <span className="status status-new">Featured</span>}
                  </td>
                  <td className="actions">
                    <Link className="icon-btn" to={`/admin/products/${p._id}`} aria-label={`Edit ${p.name}`}><Icon name="edit" size={18} /></Link>
                    <button className="icon-btn danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Icon name="trash" size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data?.pages > 1 && (
        <nav className="pager"><button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button><span>Page {data.page} of {data.pages}</span><button disabled={f.page >= data.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button></nav>
      )}
    </>
  );
}
