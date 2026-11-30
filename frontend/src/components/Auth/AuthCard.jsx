import Logo from '../Brand/Logo';
import WaveBackground from '../Brand/WaveBackground';

// Shared shell for the small public auth pages (forgot / reset / verify)
const AuthCard = ({ title, subtitle, children }) => (
  <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
    <WaveBackground />
    <div className="relative w-full max-w-md">
      <div className="flex justify-center mb-8"><Logo size="lg" /></div>
      <div className="bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl border border-brand-100 dark:border-white/10 rounded-3xl p-8 shadow-card">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">{title}</h1>
        {subtitle && <p className="text-slate-500 text-sm mb-6">{subtitle}</p>}
        {children}
      </div>
    </div>
  </div>
);

export default AuthCard;
