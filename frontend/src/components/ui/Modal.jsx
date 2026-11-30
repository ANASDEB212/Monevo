import { X } from 'lucide-react';

// Generic modal shell matching the existing TransactionModal look
const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;
  return (
    <div
      className="modal-backdrop fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`modal-panel bg-white dark:bg-slate-900 rounded-2xl w-full ${maxWidth} shadow-2xl max-h-[92vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export const Field = ({ label, error, children, hint }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const ProgressBar = ({ percent, color }) => {
  const pct = Math.max(0, Math.min(100, percent));
  const auto = percent >= 100 ? 'bg-red-500' : percent >= 80 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="h-2.5 rounded-full bg-brand-100/70 dark:bg-white/10 overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color ? '' : auto}`} style={{ width: `${pct}%`, backgroundColor: color || undefined }} />
    </div>
  );
};

export const EmptyState = ({ emoji, title, hint, action }) => (
  <div className="card text-center py-14">
    <div className="text-5xl mb-3">{emoji}</div>
    <p className="text-slate-700 dark:text-slate-200 font-semibold">{title}</p>
    <p className="text-slate-400 text-sm mt-1 max-w-sm mx-auto">{hint}</p>
    {action}
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between gap-3 mb-6">
    <div>
      <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
      <p className="text-slate-400 text-sm mt-0.5">{subtitle}</p>
    </div>
    {action}
  </div>
);

export default Modal;
