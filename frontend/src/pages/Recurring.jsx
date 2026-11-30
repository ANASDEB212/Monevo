import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Pause, Play, Repeat } from 'lucide-react';
import toast from 'react-hot-toast';
import { recurringAPI } from '../services/api';
import { useAccounts } from '../hooks/useAccounts';
import { useLang } from '../context/LanguageContext';
import Modal, { Field, EmptyState, PageHeader } from '../components/ui/Modal';
import ConfirmModal from '../components/Modals/ConfirmModal';
import { formatCurrency, formatDate, toInputDate, getIncomeCategories, getExpenseCategories, getCategoryColor } from '../utils/helpers';

const blank = () => ({ type: 'expense', amount: '', category: '', description: '', frequency: 'monthly', startDate: toInputDate(new Date()), endDate: '', account: '' });

const Recurring = () => {
  const { t, tc } = useLang();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(blank());
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);
  const { accounts } = useAccounts();

  const load = useCallback(async () => {
    try { const { data } = await recurringAPI.getAll(); setItems(data.recurring || []); }
    catch (e) { toast.error(e.response?.data?.message || t('common.error')); }
    finally { setLoading(false); }
  }, []); // eslint-disable-line
  useEffect(() => { load(); }, [load]);

  const openModal = (r = {}) => {
    setForm(r._id ? {
      type: r.type, amount: String(r.amount), category: r.category, description: r.description || '', frequency: r.frequency,
      startDate: toInputDate(r.startDate), endDate: r.endDate ? toInputDate(r.endDate) : '', account: r.account || '',
    } : blank());
    setModal(r);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!(parseFloat(form.amount) > 0) || !form.category) return toast.error(t('tx.validAmount'));
    setSaving(true);
    const payload = { ...form, amount: parseFloat(form.amount), endDate: form.endDate || null, account: form.account || null };
    try {
      if (modal._id) await recurringAPI.update(modal._id, payload); else await recurringAPI.create(payload);
      toast.success(t('common.saved')); setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setSaving(false); }
  };

  const toggle = async (r) => {
    try { await recurringAPI.update(r._id, { active: !r.active }); load(); } catch { toast.error(t('common.error')); }
  };

  const remove = async () => {
    try { await recurringAPI.delete(del._id); toast.success(t('common.deleted')); setDel(null); load(); }
    catch { toast.error(t('common.error')); }
  };

  const cats = form.type === 'income' ? getIncomeCategories() : getExpenseCategories();

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <PageHeader title={t('rec.title')} subtitle={t('rec.subtitle')}
        action={<button onClick={() => openModal()} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16} /><span className="hidden sm:inline">{t('rec.add')}</span></button>} />

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card h-20 animate-pulse" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState emoji="🔁" title={t('rec.empty')} hint={t('rec.emptyHint')} />
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r._id} className={`card !p-4 flex items-center gap-4 group ${r.active ? '' : 'opacity-60'}`}>
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: getCategoryColor(r.category) + '25', color: getCategoryColor(r.category) }}>
                <Repeat size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white truncate">{r.description || tc(r.category)}</p>
                <p className="text-xs text-slate-400">
                  {tc(r.category)} · {t(`rec.${r.frequency}`)} · {t('rec.next')}: {r.active ? formatDate(r.nextDate) : t('common.paused')}
                </p>
              </div>
              <p className={`font-amount font-semibold whitespace-nowrap ${r.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                {r.type === 'income' ? '+' : '−'}{formatCurrency(r.amount)}
              </p>
              <div className="flex gap-1">
                <button onClick={() => toggle(r)} title={r.active ? t('rec.pause') : t('rec.resume')} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-white/10 text-slate-500">
                  {r.active ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button onClick={() => openModal(r)} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-white/10 text-slate-500"><Pencil size={15} /></button>
                <button onClick={() => setDel(r)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-500 hover:text-red-500"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal !== null} onClose={() => setModal(null)} title={modal?._id ? t('rec.edit') : t('rec.add')}>
        <form onSubmit={save} className="space-y-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
            {['income', 'expense'].map((ty) => (
              <button type="button" key={ty} onClick={() => setForm((p) => ({ ...p, type: ty, category: '' }))}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${form.type === ty ? (ty === 'income' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white') : 'text-slate-500'}`}>
                {t(`common.${ty}`)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('common.amount')}><input type="number" min="0.01" step="0.01" className="input font-amount" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} /></Field>
            <Field label={t('rec.frequency')}>
              <select className="input" value={form.frequency} onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))}>
                {['weekly', 'monthly', 'yearly'].map((f) => <option key={f} value={f}>{t(`rec.${f}`)}</option>)}
              </select>
            </Field>
          </div>
          <Field label={t('common.category')}>
            <select className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              <option value="">{t('tx.selectCategory')}</option>
              {cats.map((c) => <option key={c} value={c}>{tc(c)}</option>)}
            </select>
          </Field>
          <Field label={`${t('common.description')} (${t('common.optional')})`}><input className="input" maxLength={200} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Rent, Netflix, Salary…" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('rec.start')}><input type="date" className="input" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} /></Field>
            <Field label={`${t('rec.end')} (${t('common.optional')})`}><input type="date" className="input" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} /></Field>
          </div>
          {accounts.length > 0 && (
            <Field label={`${t('tx.account')} (${t('common.optional')})`}>
              <select className="input" value={form.account} onChange={(e) => setForm((p) => ({ ...p, account: e.target.value }))}>
                <option value="">{t('common.none')}</option>
                {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </Field>
          )}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={Boolean(del)} onClose={() => setDel(null)} onConfirm={remove} title={t('common.delete')}
        message={del ? `${del.description || tc(del.category)} — ${t('common.confirmDelete')}` : ''} />
    </div>
  );
};

export default Recurring;
