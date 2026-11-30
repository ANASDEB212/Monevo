import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { budgetsAPI } from '../services/api';
import { useLang } from '../context/LanguageContext';
import Modal, { Field, ProgressBar, EmptyState, PageHeader } from '../components/ui/Modal';
import ConfirmModal from '../components/Modals/ConfirmModal';
import { formatCurrency, getExpenseCategories, getCategoryColor } from '../utils/helpers';

const Budgets = () => {
  const { t, tc } = useLang();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | {} (new) | budget (edit)
  const [form, setForm] = useState({ category: '', limit: '' });
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await budgetsAPI.getAll();
      setBudgets(data.budgets || []);
    } catch (e) {
      toast.error(e.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const openModal = (b = {}) => {
    setForm({ category: b.category || '', limit: b.limit ? String(b.limit) : '' });
    setModal(b);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.category || !(parseFloat(form.limit) > 0)) return toast.error(t('tx.validAmount'));
    setSaving(true);
    try {
      await budgetsAPI.save({ category: form.category, limit: parseFloat(form.limit) });
      toast.success(t('common.saved'));
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally { setSaving(false); }
  };

  const remove = async () => {
    try {
      await budgetsAPI.delete(del._id);
      toast.success(t('common.deleted'));
      setDel(null);
      load();
    } catch { toast.error(t('common.error')); }
  };

  const used = new Set(budgets.map((b) => b.category));
  const available = getExpenseCategories().filter((c) => !used.has(c) || c === modal?.category);

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <PageHeader
        title={t('budgets.title')} subtitle={t('budgets.subtitle')}
        action={<button onClick={() => openModal()} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16} />{t('budgets.add')}</button>}
      />

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card h-24 animate-pulse" />)}</div>
      ) : budgets.length === 0 ? (
        <EmptyState emoji="🎯" title={t('budgets.empty')} hint={t('budgets.emptyHint')} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((b) => {
            const left = b.limit - b.spent;
            return (
              <div key={b._id} className="card !p-5 group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryColor(b.category) }} />
                    <h3 className="font-bold text-slate-900 dark:text-white">{tc(b.category)}</h3>
                  </div>
                  <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(b)} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-white/10 text-slate-500" title={t('common.edit')}><Pencil size={14} /></button>
                    <button onClick={() => setDel(b)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-500 hover:text-red-500" title={t('common.delete')}><Trash2 size={14} /></button>
                  </div>
                </div>
                <ProgressBar percent={b.percent} />
                <div className="flex justify-between items-baseline mt-3 text-sm">
                  <span className="text-slate-500">{t('budgets.spent')}: <b className="font-amount text-slate-900 dark:text-white">{formatCurrency(b.spent)}</b> / {formatCurrency(b.limit)}</span>
                  <span className={`font-bold ${b.percent >= 100 ? 'text-red-500' : b.percent >= 80 ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'}`}>{Math.round(b.percent)}%</span>
                </div>
                <p className={`text-xs mt-1 ${left < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                  {left >= 0 ? `${formatCurrency(left)} ${t('budgets.left')}` : `${formatCurrency(-left)} ${t('budgets.over')}`}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modal !== null} onClose={() => setModal(null)} title={modal?._id ? t('budgets.edit') : t('budgets.add')}>
        <form onSubmit={save} className="space-y-5">
          <Field label={t('common.category')}>
            <select className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} disabled={Boolean(modal?._id)}>
              <option value="">{t('tx.selectCategory')}</option>
              {available.map((c) => <option key={c} value={c}>{tc(c)}</option>)}
            </select>
          </Field>
          <Field label={t('budgets.limit')}>
            <input type="number" min="0.01" step="0.01" className="input font-amount" placeholder="0.00"
              value={form.limit} onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))} />
          </Field>
          <div className="flex gap-3">
            <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={Boolean(del)} onClose={() => setDel(null)} onConfirm={remove} title={t('common.delete')}
        message={del ? `${tc(del.category)} — ${t('common.confirmDelete')}` : ''} />
    </div>
  );
};

export default Budgets;
