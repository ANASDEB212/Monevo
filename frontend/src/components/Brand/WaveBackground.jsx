// Soft lavender waves used behind the app (matches the Monevo theme)
const WaveBackground = () => (
  <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
    <svg className="absolute -top-10 left-1/4 w-[900px] opacity-70 dark:opacity-20" viewBox="0 0 900 300" fill="none">
      <defs>
        <linearGradient id="wv1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9c9ff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#efe7ff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path d="M0 40 C150 -20 300 120 470 70 C650 20 760 -30 900 30 L900 0 L0 0 Z" fill="url(#wv1)" />
    </svg>

    <svg className="absolute bottom-0 left-0 w-[620px] opacity-80 dark:opacity-25" viewBox="0 0 620 320" fill="none">
      <defs>
        <linearGradient id="wv2" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#b79cff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e9deff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path d="M0 320 L0 120 C90 40 190 150 290 210 C380 265 500 230 620 320 Z" fill="url(#wv2)" />
    </svg>

    <svg className="absolute bottom-0 right-0 w-[700px] opacity-80 dark:opacity-25" viewBox="0 0 700 340" fill="none">
      <defs>
        <linearGradient id="wv3" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#a688ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ece4ff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path d="M700 340 L700 60 C620 20 540 120 450 190 C360 260 200 240 120 340 Z" fill="url(#wv3)" />
    </svg>
  </div>
);

export default WaveBackground;
