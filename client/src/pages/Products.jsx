import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import PageHeader from '../components/PageHeader.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Icon from '../components/Icon.jsx';
import { useTitle } from '../hooks.js';

export default function Products() {
  useTitle('Products');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const search = params.get('search') || '';
  const page = Number(params.get('page')) || 1;

  const [cats, setCats] = useState([]);
  const [brands, setBrands] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState(search);

  useEffect(() => {
    api.get('/categories').then((r) => setCats(r.data)).catch(() => {});
    api.get('/products/brands').then((r) => setBrands(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    setError('');
    api
      .get('/products', { params: { category, brand, search, page, limit: 12 } })
      .then((r) => setData(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [category, brand, search, page]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: '', ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  const active = category || brand || search;

  return (
    <>
      <PageHeader title="Products" text="Computers, CCTV, networking, printers, storage and more. Send an inquiry for price and availability." crumbs={[[null, 'Products']]} />
      <section className="section">
        <div className="container shop">
          <aside className="filters">
            <form onSubmit={(e) => { e.preventDefault(); update({ search: q.trim() }); }} className="search">
              <Icon name="search" size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
            </form>
            <h4>Categories</h4>
            <div className="pills">
              <button className={!category ? 'on' : ''} onClick={() => update({ category: '' })}>All</button>
              {cats.map((c) => (
                <button key={c._id} className={category === c.slug ? 'on' : ''} onClick={() => update({ category: c.slug })}>
                  {c.name} <small>{c.productCount}</small>
                </button>
              ))}
            </div>
            {brands.length > 0 && (
              <>
                <h4>Brand</h4>
                <select value={brand} onChange={(e) => update({ brand: e.target.value })} aria-label="Filter by brand">
                  <option value="">All brands</option>
                  {brands.map((b) => <option key={b}>{b}</option>)}
                </select>
              </>
            )}
            {active && <button className="link-btn" onClick={() => { setQ(''); setParams({}); }}>Clear filters</button>}
          </aside>

          <div>
            {error && <div className="alert alert-error">{error}</div>}
            {!data && !error && <div className="grid grid-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" />)}</div>}
            {data && (
              <>
                <p className="result-count">{data.total} product{data.total === 1 ? '' : 's'}</p>
                {data.items.length ? (
                  <div className="grid grid-3">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
                ) : (
                  <div className="empty">No products match these filters. Try another category or <button className="link-btn" onClick={() => { setQ(''); setParams({}); }}>clear filters</button>.</div>
                )}
                {data.pages > 1 && (
                  <nav className="pager" aria-label="Pagination">
                    <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
                    <span>Page {data.page} of {data.pages}</span>
                    <button disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
