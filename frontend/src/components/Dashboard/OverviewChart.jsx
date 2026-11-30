import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { BarChart3, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-brand-100 dark:border-white/10 rounded-2xl shadow-card p-3 text-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-slate-600 dark:text-slate-400 capitalize">{entry.name}:</span>
          <span className="font-amount font-medium text-slate-900 dark:text-white">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

const OverviewChart = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="card">
        <div className="h-5 bg-brand-100/60 dark:bg-slate-800 rounded w-32 mb-6 animate-pulse" />
        <div className="h-64 bg-brand-100/60 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-300 flex items-center justify-center">
            <BarChart3 size={20} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">Income vs Expenses</h3>
            <p className="text-xs text-slate-500 mt-0.5">Last 12 months overview</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-brand-700" />
            <span className="text-slate-600 dark:text-slate-400">Income</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-brand-300" />
            <span className="text-slate-600 dark:text-slate-400">Expenses</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-brand-100 dark:border-white/10 text-slate-800 dark:text-slate-200 font-semibold bg-white/70 dark:bg-white/5">
            12 Months <ChevronDown size={13} />
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#5b21b6" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#5b21b6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c084fc" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e6dffa" strokeOpacity={0.8} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#7a6bb0' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#7a6bb0' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
            width={45}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="income"
            stroke="#5b21b6"
            strokeWidth={2}
            fill="url(#colorIncome)"
            dot={{ r: 3.5, fill: '#fff', stroke: '#5b21b6', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: '#5b21b6' }}
          />
          <Area
            type="monotone"
            dataKey="expenses"
            stroke="#c084fc"
            strokeWidth={2}
            fill="url(#colorExpenses)"
            dot={{ r: 3.5, fill: '#fff', stroke: '#c084fc', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: '#c084fc' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OverviewChart;
