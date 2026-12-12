import { Link } from 'react-router-dom';
import { imgUrl, money } from '../api.js';
import PlaceholderImg from './PlaceholderImg.jsx';
import Icon from './Icon.jsx';

export default function ProductCard({ product: p }) {
  const price = money(p.price);
  return (
    <Link to={`/products/${p.slug}`} className="x-pcard">
      <div className="x-pcard-media">
        {p.images?.[0] ? <img src={imgUrl(p.images[0])} alt={p.name} loading="lazy" /> : <PlaceholderImg label="" />}
        {p.featured && <span className="x-badge">Featured</span>}
      </div>
      <div className="x-pcard-body">
        <span className="x-pcard-meta">{[p.category?.name, p.brand].filter(Boolean).join(', ')}</span>
        <h3>{p.name}</h3>
        <div className="x-pcard-foot">
          <strong className={price ? '' : 'x-ask'}>{price || 'Ask for price'}</strong>
          <span className="x-pcard-go" aria-hidden="true"><Icon name="arrow" size={17} /></span>
        </div>
      </div>
    </Link>
  );
}