import Icon from './Icon.jsx';

export default function ServiceCard({ icon, title, text }) {
  return (
    <li className="x-svc">
      <span className="x-svc-icon"><Icon name={icon} size={24} /></span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </li>
  );
}