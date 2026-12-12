import Icon from './Icon.jsx';

export default function PlaceholderImg({ label = 'Photo coming soon' }) {
  return (
    <div className="ph-img" role="img" aria-label={label}>
      <Icon name="image" size={34} />
      <span>{label}</span>
    </div>
  );
}
