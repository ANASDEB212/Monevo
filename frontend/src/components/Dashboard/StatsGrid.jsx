import { Wallet, CreditCard, Scale, PiggyBank } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';
import { Sparkline } from '../Brand/Illustrations';
import { useLang } from '../../context/LanguageContext';

const ICON_STYLES = {
  violet: { chip: 'bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-300', spark: '#8b5cf6' },
  pink: { chip: 'bg-rose-100 dark:bg-rose-500/20 text-rose-500 dark:text-rose-300', spark: '#f43f5e' },
  green: { chip: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300', spark: '#10b981' },
  red: { chip: 'bg-rose-100 dark:bg-rose-500/20 text-rose-500 dark:text-rose-300', spark: '#f43f5e' },
};

const StatsGrid = ({ summary, loading }) => {
  const { t } = useLang();
  const balance = summary?.balance ?? 0;

  const stats = [
    {
      title: t('stats.income'),
      display: formatCurrency(summary?.income || 0),
      icon: Wallet,
      style: 'violet',
      hint: { text: `↑ ${t('stats.thisMonth')}`, tone: 'text-emerald-600 dark:text-emerald-400' },
    },
    {
      title: t('stats.expenses'),
      display: formatCurrency(summary?.expenses || 0),
      icon: CreditCard,
      style: 'pink',
      hint: { text: `↓ ${t('stats.thisMonth')}`, tone: 'text-rose-500 dark:text-rose-400' },
    },
    {
      title: t('stats.balance'),
      display: formatCurrency(balance),
      icon: Scale,
      style: balance >= 0 ? 'violet' : 'red',
      hint: balance >= 0
        ? { text: `↑ ${t('stats.positive')}`, tone: 'text-emerald-600 dark:text-emerald-400' }
        : { text: `↓ ${t('stats.overspending')}`, tone: 'text-rose-500 dark:text-rose-400' },
    },
    {
      title: t('stats.savings'),
      display: `${summary?.savingsRate ?? 0}%`,
      icon: PiggyBank,
      style: 'green',
      hint: { text: t('stats.ofIncome'), tone: 'text-slate-500 dark:text-slate-400' },
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => {
        const st = ICON_STYLES[stat.style];
        return (
          <div key={stat.title} className="card relative overflow-hidden !p-5">
            <div className="flex items-start justify-between mb-3 relative z-10">
              <p className="text-[15px] font-semibold text-slate-800 dark:text-slate-300">{stat.title}</p>
              <div className={`w-11 h-11 rounded-full flex items-center justify-center ${st.chip}`}>
                <stat.icon size={19} />
              </div>
            </div>

            {loading ? (
              <div className="h-8 bg-brand-100/60 dark:bg-slate-800 rounded-lg animate-pulse w-3/4 mb-2" />
            ) : (
              <p className="relative z-10 text-2xl xl:text-[26px] font-extrabold text-slate-900 dark:text-white tracking-tight">
                {stat.display}
              </p>
            )}

            {!loading && (
              <p className={`relative z-10 text-xs font-semibold mt-2 ${stat.hint.tone}`}>{stat.hint.text}</p>
            )}

            <Sparkline id={i} color={st.spark} />
          </div>
        );
      })}
    </div>
  );
};

export default StatsGrid;
