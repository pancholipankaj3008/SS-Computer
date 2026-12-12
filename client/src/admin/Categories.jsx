import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useToast } from './Toast.jsx';

export default function Categories() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ id: null, name: '', description: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get('/categories').then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  const reset = () => setForm({ id: null, name: '', description: '' });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErr('Enter a category name');
    setBusy(true); setErr('');
    try {
      const body = { name: form.name, description: form.description };
      if (form.id) await api.put(`/categories/${form.id}`, body); else await api.post('/categories', body);
      toast(form.id ? 'Category updated' : 'Category added');
      reset(); load();
    } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c._id}`); toast('Category deleted'); load(); } catch (x) { toast(errMsg(x), 'err'); }
  };

  return (
    <>
      <div className="adm-head"><div><h1>Categories</h1><p>Group products so customers can find them quickly.</p></div></div>
      <div className="adm-two adm-two-cat">
        <form className="panel form" onSubmit={save} noValidate>
          <h2>{form.id ? 'Edit category' : 'Add category'}</h2>
          <label className="field"><span>Name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field"><span>Short description <small>(optional)</small></span><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          {err && <div className="alert alert-error" role="alert">{err}</div>}
          <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{form.id ? 'Save changes' : 'Add category'}</button>{form.id && <button type="button" className="btn btn-outline" onClick={() => { reset(); setErr(''); }}>Cancel</button>}</div>
        </form>
        <section className="panel">
          <h2>All categories</h2>
          {!list ? <p className="muted">Loading…</p> : list.length === 0 ? <p className="muted">No categories yet. Add one to start listing products.</p> : (
            <ul className="cat-list">
              {list.map((c) => (
                <li key={c._id}>
                  <div><b>{c.name}</b><small>{c.productCount} visible product{c.productCount === 1 ? '' : 's'}{c.description ? ` · ${c.description}` : ''}</small></div>
                  <div className="actions">
                    <button className="icon-btn" onClick={() => { setForm({ id: c._id, name: c.name, description: c.description || '' }); setErr(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label={`Edit ${c.name}`}><Icon name="edit" size={18} /></button>
                    <button className="icon-btn danger" onClick={() => remove(c)} aria-label={`Delete ${c.name}`}><Icon name="trash" size={18} /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
