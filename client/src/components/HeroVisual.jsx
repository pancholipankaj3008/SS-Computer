// Network rack: two switches + an NVR, with a CCTV dome above.
// The port-LED sweep is the one animated moment on the page.
const PORTS = 12;

function Switch({ x, y, w, rows, delay = 0, label }) {
  const gap = (w - 120) / PORTS;
  const pw = Math.max(gap - 8, 14);
  return (
    <g>
      <rect x={x} y={y} width={w} height={rows * 44 + 32} rx="12" fill="url(#chassis)" stroke="#4cb8f5" strokeOpacity=".35" />
      <rect x={x + 14} y={y + 14} width="46" height="8" rx="4" fill="#4cb8f5" />
      <text x={x + 14} y={y + 40} fill="#7fa3e8" fontSize="10" fontFamily="Figtree, sans-serif">{label}</text>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: PORTS }).map((__, i) => {
          const px = x + 84 + i * gap;
          const py = y + 30 + r * 44;
          return (
            <g key={`${r}-${i}`}>
              <rect x={px} y={py} width={pw} height="24" rx="4" fill="#040c2a" stroke="#27478f" />
              <circle className="x-led" cx={px + pw / 2} cy={py - 6} r="2.6" fill="#4cb8f5"
                style={{ animationDelay: `${delay + (r * PORTS + i) * 0.14}s` }} />
            </g>
          );
        })
      )}
    </g>
  );
}

export default function HeroVisual() {
  return (
    <svg className="x-hero-svg" viewBox="0 0 560 420" role="img" aria-label="Network rack with switches, a recorder and a CCTV dome camera">
      <defs>
        <linearGradient id="chassis" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#163a9e" />
          <stop offset="1" stopColor="#0a1d57" />
        </linearGradient>
        <radialGradient id="lens" cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#9be0ff" />
          <stop offset=".45" stopColor="#1f4fe0" />
          <stop offset="1" stopColor="#04102e" />
        </radialGradient>
        <radialGradient id="halo" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#1f4fe0" stopOpacity=".55" />
          <stop offset="1" stopColor="#1f4fe0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="280" cy="290" rx="300" ry="150" fill="url(#halo)" />

      {/* cable from camera to rack */}
      <path d="M470 150 C 470 110, 300 150, 120 120" fill="none" stroke="#4cb8f5" strokeWidth="2" strokeDasharray="4 6" opacity=".6" />

      {/* dome camera */}
      <g transform="translate(400 18)">
        <path d="M10 118a60 60 0 0 1 120 0z" fill="#f4f8ff" />
        <rect x="4" y="116" width="132" height="14" rx="7" fill="#dbe7fb" />
        <circle cx="70" cy="96" r="26" fill="#0a1f5c" />
        <circle cx="70" cy="96" r="18" fill="url(#lens)" />
        <circle cx="63" cy="89" r="4" fill="#fff" opacity=".85" />
        <circle cx="118" cy="104" r="4" fill="#ff4d5e" className="x-rec" />
      </g>

      <Switch x={10} y={168} w={540} rows={2} label="SW-01" />
      <Switch x={40} y={292} w={480} rows={1} delay={1.1} label="SW-02" />

      {/* NVR */}
      <g transform="translate(70 360)">
        <rect width="420" height="48" rx="10" fill="#0a1d57" stroke="#4cb8f5" strokeOpacity=".35" />
        <rect x="16" y="18" width="150" height="12" rx="6" fill="#040c2a" />
        <text x="190" y="29" fill="#7fa3e8" fontSize="11" fontFamily="Figtree, sans-serif">NVR · 16 channels recording</text>
        <circle cx="398" cy="24" r="5" fill="#34d399" />
      </g>
    </svg>
  );
}