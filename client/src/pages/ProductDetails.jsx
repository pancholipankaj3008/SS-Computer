import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { errMsg, imgUrl, money } from '../api.js';
import PageHeader from '../components/PageHeader.jsx';
import PlaceholderImg from '../components/PlaceholderImg.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Modal from '../components/Modal.jsx';
import Icon from '../components/Icon.jsx';
import { useTitle } from '../hooks.js';
import { useSettings, waLink } from '../context/Settings.jsx';

export default function ProductDetails() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [p, setP] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');
  const [img, setImg] = useState(0);
  const [open, setOpen] = useState(false);
  useTitle(p?.name || 'Product');

  useEffect(() => {
    setP(null); setError(''); setImg(0);
    window.scrollTo(0, 0);
    api.get(`/products/${slug}`).then((r) => {
      setP(r.data);
      api.get('/products', { params: { category: r.data.category?.slug, limit: 5 } })
        .then((x) => setRelated(x.data.items.filter((i) => i._id !== r.data._id).slice(0, 4)))
        .catch(() => {});
    }).catch((e) => setError(e.response?.status === 404 ? 'This product is no longer available.' : errMsg(e)));
  }, [slug]);

  if (error) {
    return (
      <section className="section"><div className="container empty">{error} <Link to="/products" className="link-arrow">Back to products</Link></div></section>
    );
  }
  if (!p) return <section className="section"><div className="container"><div className="skeleton tall" /></div></section>;

  const price = money(p.price);
  return (
    <>
      <PageHeader title={p.name} crumbs={[['/products', 'Products'], p.category ? [`/products?category=${p.category.slug}`, p.category.name] : [null, ''], [null, p.name]].filter((c) => c[1])} />
      <section className="section">
        <div className="container detail">
          <div className="gallery">
            <div className="gallery-main">
              {p.images.length ? <img src={imgUrl(p.images[img])} alt={p.name} /> : <PlaceholderImg />}
            </div>
            {p.images.length > 1 && (
              <div className="thumbs">
                {p.images.map((src, i) => (
                  <button key={src} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`}><img src={imgUrl(src)} alt="" /></button>
                ))}
              </div>
            )}
          </div>
          <div className="detail-info">
            <div className="tags">
              {p.category && <span className="tag">{p.category.name}</span>}
              {p.brand && <span className="tag tag-brand">{p.brand}</span>}
            </div>
            <h2>{p.name}</h2>
            <p className="price">{price || 'Price on request'}</p>
            {p.description && <p className="detail-desc">{p.description}</p>}
            {p.features?.length > 0 && (
              <ul className="features">
                {p.features.map((f) => <li key={f}><Icon name="check" size={18} stroke={2.4} />{f}</li>)}
              </ul>
            )}
            <div className="detail-actions">
              <button className="btn btn-primary" onClick={() => setOpen(true)}>Send inquiry</button>
              <a className="btn btn-whatsapp-outline" target="_blank" rel="noreferrer" href={waLink(settings, `Hello SS COMPUTER, I am interested in "${p.name}". Please share details and price.`)}>
                <Icon name="whatsapp" size={20} /> WhatsApp
              </a>
              <a className="btn btn-outline" href={`tel:${settings.phone}`}><Icon name="phone" size={18} /> Call</a>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section-tint">
          <div className="container">
            <h2 className="h-sm">More in {p.category?.name}</h2>
            <div className="grid grid-4">{related.map((r) => <ProductCard key={r._id} product={r} />)}</div>
          </div>
        </section>
      )}
      {open && <Modal title="Product inquiry" onClose={() => setOpen(false)}><InquiryForm product={p} /></Modal>}
    </>
  );
}
