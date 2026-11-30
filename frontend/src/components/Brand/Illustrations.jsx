// Lightweight inline illustrations (no external assets)
export const WalletIllustration = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 260 180" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="w-body" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8b6bf5" />
        <stop offset="1" stopColor="#4a22b0" />
      </linearGradient>
      <linearGradient id="w-flap" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a58bff" />
        <stop offset="1" stopColor="#6d42e0" />
      </linearGradient>
      <radialGradient id="coin" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffe28a" />
        <stop offset="1" stopColor="#f5a623" />
      </radialGradient>
    </defs>
    <ellipse cx="130" cy="165" rx="82" ry="9" fill="#2b0f6b" opacity="0.25" />
    <rect x="62" y="48" width="128" height="104" rx="18" fill="url(#w-body)" />
    <path d="M62 78 Q62 52 90 52 L170 40 Q190 38 190 58 L190 78 Z" fill="url(#w-flap)" />
    <rect x="150" y="88" width="56" height="34" rx="12" fill="#5a30c9" stroke="#a58bff" strokeWidth="2" />
    <circle cx="170" cy="105" r="6" fill="#efe9ff" />
    <circle cx="86" cy="30" r="17" fill="url(#coin)" />
    <circle cx="86" cy="30" r="10" fill="none" stroke="#fff3c4" strokeWidth="2" opacity="0.85" />
    <circle cx="205" cy="40" r="13" fill="url(#coin)" />
    <circle cx="205" cy="40" r="7" fill="none" stroke="#fff3c4" strokeWidth="2" opacity="0.85" />
    <circle cx="60" cy="118" r="12" fill="url(#coin)" />
    <circle cx="60" cy="118" r="6" fill="none" stroke="#fff3c4" strokeWidth="2" opacity="0.85" />
    <path d="M222 70 l10 -6 M226 84 l12 0 M218 56 l5 -10" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
  </svg>
);

export const EmptyChartIllustration = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 220 160" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="ec-card" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e6dcff" />
        <stop offset="1" stopColor="#bda6ff" />
      </linearGradient>
    </defs>
    <ellipse cx="110" cy="138" rx="86" ry="16" fill="#ddd1ff" opacity="0.7" />
    <rect x="40" y="20" width="120" height="96" rx="14" fill="url(#ec-card)" />
    <rect x="56" y="82" width="16" height="22" rx="3" fill="#8b6bf5" />
    <rect x="80" y="64" width="16" height="40" rx="3" fill="#7048e0" />
    <rect x="104" y="74" width="16" height="30" rx="3" fill="#a68cff" />
    <rect x="52" y="36" width="52" height="5" rx="2.5" fill="#fff" opacity="0.7" />
    <circle cx="138" cy="98" r="24" fill="#fff" fillOpacity="0.35" stroke="#6d3fe0" strokeWidth="7" />
    <path d="M132 92 l12 12 M144 92 l-12 12" stroke="#6d3fe0" strokeWidth="4" strokeLinecap="round" />
    <path d="M156 116 l22 22" stroke="#4a22b0" strokeWidth="9" strokeLinecap="round" />
    <path d="M168 40 l8 -6 M174 52 l11 -2" stroke="#7048e0" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Decorative sparkline used at the bottom of stat cards
export const Sparkline = ({ color = '#8b5cf6', id }) => (
  <svg className="absolute bottom-0 right-0 w-40 h-14 pointer-events-none" viewBox="0 0 160 56" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.28" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d="M0 52 C25 50 40 36 62 38 C85 40 95 22 118 24 C138 26 148 10 160 6 L160 56 L0 56 Z" fill={`url(#sp-${id})`} />
    <path d="M0 52 C25 50 40 36 62 38 C85 40 95 22 118 24 C138 26 148 10 160 6" stroke={color} strokeOpacity="0.45" strokeWidth="1.5" />
  </svg>
);
