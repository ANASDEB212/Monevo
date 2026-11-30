import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { budgetsAPI } from '../../services/api';
import { useLang } from '../../context/LanguageContext';

// Budget alerts (>= 80%) shown in the header bell
const NotificationsBell = () => {
  const { t, tc } = useLang();
  const [budgets, setBudgets] = useState([]);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const load = useCallback(async () => {
    try {
      const { data } = await budgetsAPI.getAll();
      setBudgets(data.budgets || []);
    } catch { /* keep last known alerts */ }
  }, []);

  // Refresh on navigation and every 5 minutes
  useEffect(() => { load(); }, [load, location.pathname]);
  useEffect(() => {
    const id = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [load]);

  const alerts = useMemo(
    () => budgets.filter((b) => b.percent >= 80).sort((a, b) => b.percent - a.percent),
    [budgets]
  );

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2.5 rounded-xl text-brand-600 dark:text-brand-300 hover:bg-brand-100/70 dark:hover:bg-white/10 transition-all"
        title={t('budgets.notifications')}
      >
        <Bell size={19} />
        {alerts.length > 0 && (
          <span className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
            {alerts.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute end-0 mt-2 w-80 max-w-[85vw] bg-white dark:bg-slate-800 rounded-2xl shadow-card border border-brand-100 dark:border-white/10 z-20 overflow-hidden">
            <div className="px-4 py-3 border-b border-brand-100/70 dark:border-white/10 font-semibold text-sm text-slate-900 dark:text-white">
              {t('budgets.notifications')}
            </div>
            {alerts.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-500 text-center">{t('budgets.noAlerts')}</p>
            ) : (
              <ul className="max-h-72 overflow-y-auto">
                {alerts.map((b) => (
                  <li key={b._id}>
                    <Link to="/budgets" onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-brand-50 dark:hover:bg-white/5 text-sm text-slate-700 dark:text-slate-200">
                      <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${b.percent >= 100 ? 'bg-red-500' : 'bg-amber-500'}`} />
                      {b.percent >= 100
                        ? t('budgets.exceeded', { cat: tc(b.category), pct: Math.round(b.percent) })
                        : t('budgets.warn', { cat: tc(b.category), pct: Math.round(b.percent) })}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationsBell;
