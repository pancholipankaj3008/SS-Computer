import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg, imgUrl } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useToast } from './Toast.jsx';

const EMPTY = { name: '', category: '', brand: '', price: '', description: '', features: '', featured: false, active: true };
const MAX = 8;

export default function ProductEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const fileRef = useRef();
  const [v, setV] = useState(EMPTY);
  const [cats, setCats] = useState([]);
  const [existing, setExisting] = useState([]);
  const [files, setFiles] = useState([]); // [{file, url}]
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { api.get('/categories').then((r) => setCats(r.data)); }, []);
  useEffect(() => {
    if (!id) return;
    api.get(`/admin/products/${id}`).then(({ data: p }) => {
      setV({ name: p.name, category: p.category?._id || '', brand: p.brand || '', price: p.price ?? '', description: p.description || '', features: (p.features || []).join('\n'), featured: p.featured, active: p.active });
      setExisting(p.images || []);
    }).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  }, [id]);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), []); // eslint-disable-line

  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const pick = (e) => {
    const room = MAX - existing.length - files.length;
    const chosen = [...e.target.files].slice(0, Math.max(room, 0));
    if (e.target.files.length > chosen.length) toast(`Only ${MAX} images per product`, 'err');
    const bad = chosen.find((f) => f.size > 5 * 1024 * 1024);
    if (bad) { toast(`${bad.name} is over 5 MB`, 'err'); e.target.value = ''; return; }
    setFiles((o) => [...o, ...chosen.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    e.target.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!v.name.trim()) return setErr('Product name is required');
    if (!v.category) return setErr('Choose a category');
    if (v.price !== '' && Number(v.price) < 0) return setErr('Price cannot be negative');
    setBusy(true); setErr('');
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => fd.append(k, val));
    fd.append('existingImages', JSON.stringify(existing));
    files.forEach((f) => fd.append('images', f.file));
    try {
      if (id) await api.put(`/admin/products/${id}`, fd); else await api.post('/admin/products', fd);
      toast(id ? 'Product updated' : 'Product added');
      nav('/admin/products');
    } catch (x) { setErr(errMsg(x)); setBusy(false); }
  };

  if (loading) return <div className="adm-loading">Loading…</div>;

  return (
    <>
      <div className="adm-head"><div><h1>{id ? 'Edit product' : 'Add product'}</h1><p>Price is optional. Leave it empty to show "Price on request".</p></div><Link to="/admin/products" className="btn btn-outline">Back to products</Link></div>
      <form className="panel form" onSubmit={submit} noValidate>
        <div className="form-row">
          <label className="field"><span>Product name</span><input value={v.name} onChange={set('name')} /></label>
          <label className="field"><span>Category</span>
            <select value={v.category} onChange={set('category')}>
              <option value="">Choose category</option>
              {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label className="field"><span>Brand <small>(optional)</small></span><input value={v.brand} onChange={set('brand')} /></label>
          <label className="field"><span>Price in ₹ <small>(optional)</small></span><input type="number" min="0" step="any" value={v.price} onChange={set('price')} /></label>
        </div>
        <label className="field"><span>Description</span><textarea rows="4" value={v.description} onChange={set('description')} /></label>
        <label className="field"><span>Key features <small>(one per line)</small></span><textarea rows="4" value={v.features} onChange={set('features')} /></label>

        <div className="field">
          <span>Images <small>({existing.length + files.length}/{MAX}, up to 5 MB each)</small></span>
          <div className="img-grid">
            {existing.map((src) => (
              <div key={src} className="img-tile"><img src={imgUrl(src)} alt="" /><button type="button" onClick={() => setExisting(existing.filter((s) => s !== src))} aria-label="Remove image"><Icon name="close" size={16} /></button></div>
            ))}
            {files.map((f) => (
              <div key={f.url} className="img-tile is-new"><img src={f.url} alt="" /><button type="button" onClick={() => { URL.revokeObjectURL(f.url); setFiles(files.filter((x) => x !== f)); }} aria-label="Remove image"><Icon name="close" size={16} /></button></div>
            ))}
            {existing.length + files.length < MAX && (
              <button type="button" className="img-add" onClick={() => fileRef.current.click()}><Icon name="upload" size={24} /><span>Add images</span></button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={pick} />
          <small className="muted">The first image is used as the cover.</small>
        </div>

        <div className="checks">
          <label><input type="checkbox" checked={v.active} onChange={set('active')} /> Show on website</label>
          <label><input type="checkbox" checked={v.featured} onChange={set('featured')} /> Feature on home page</label>
        </div>
        {err && <div className="alert alert-error" role="alert">{err}</div>}
        <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Add product'}</button><Link to="/admin/products" className="btn btn-outline">Cancel</Link></div>
      </form>
    </>
  );
}
