import { Link } from 'react-router-dom';

export default function PageHeader({ title, text, crumbs = [] }) {
  return (
    <section className="page-header">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          {crumbs.map(([to, label]) => (to ? <Link key={label} to={to}>{label}</Link> : <span key={label}>{label}</span>))}
        </nav>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
