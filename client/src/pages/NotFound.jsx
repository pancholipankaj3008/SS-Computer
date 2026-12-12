import { Link } from 'react-router-dom';
import { useTitle } from '../hooks.js';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <section className="section">
      <div className="container empty">
        <h2>We could not find that page</h2>
        <p>The link may be old or mistyped.</p>
        <Link to="/" className="btn btn-primary">Go to home</Link>
      </div>
    </section>
  );
}
