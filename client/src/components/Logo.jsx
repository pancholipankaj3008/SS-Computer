export default function Logo({ light = false }) {
  return (
    <span className={`logo ${light ? 'logo-light' : ''}`} aria-label="SS COMPUTER">
      <span className="logo-mark" aria-hidden="true">SS</span>
      <span className="logo-text">
        <b>COMPUTER</b>
        <small>Build. Connect. Grow.</small>
      </span>
    </span>
  );
}
