import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, PiggyBank } from 'lucide-react';
import toast from 'react-hot-toast';
import { goalsAPI } from '../services/api';
import { useLang } from '../context/LanguageContext';
import Modal, { Field, ProgressBar, EmptyState, PageHeader } from '../components/ui/Modal';
import ConfirmModal from '../components/Modals/ConfirmModal';
import { formatCurrency, formatDate, toInputDate } from '../utils/helpers';

const COLORS = ['#8b5cf6', '#10b981', '#f97316', '#3b82f6', '#f43f5e', '#06b6d4'];

const Goals = () => {
  const { t } = useLang();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', targetAmount: '', savedAmount: '', deadline: '', color: COLORS[0] });
  const [contrib, setContrib] = useState(null);
  const [contribForm, setContribForm] = useState({ amount: '', mode: 'deposit' });
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await goalsAPI.getAll();
      setGoals(data.goals || []);
    } catch (e) { toast.error(e.response?.data?.message || t('common.error')); }
    finally { setLoading(false); }
  }, []); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const openModal = (g = {}) => {
    setForm({
      name: g.name || '',
      targetAmount: g.targetAmount ? String(g.targetAmount) : '',
      savedAmount: g.savedAmount ? String(g.savedAmount) : '',
      deadline: g.deadline ? toInputDate(g.deadline) : '',
      color: g.color || COLORS[0],
    });
    setModal(g);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !(parseFloat(form.targetAmount) > 0)) return toast.error(t('tx.validAmount'));
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      targetAmount: parseFloat(form.targetAmount),
      savedAmount: parseFloat(form.savedAmount) || 0,
      deadline: form.deadline || null,
      color: form.color,
    };
    try {
      if (modal._id) await goalsAPI.update(modal._id, payload); else await goalsAPI.create(payload);
      toast.success(t('common.saved'));
      setModal(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setSaving(false); }
  };

  const submitContrib = async (e) => {
    e.preventDefault();
    const n = parseFloat(contribForm.amount);
    if (!(n > 0)) return toast.error(t('tx.validAmount'));
    setSaving(true);
    try {
      await goalsAPI.contribute(contrib._id, contribForm.mode === 'withdraw' ? -n : n);
      toast.success(t('common.saved'));
      setContrib(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    try { await goalsAPI.delete(del._id); toast.success(t('common.deleted')); setDel(null); load(); }
    catch { toast.error(t('common.error')); }
  };

  const daysLeft = (d) => Math.ceil((new Date(d) - new Date()) / 86400000);

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <PageHeader title={t('goals.title')} subtitle={t('goals.subtitle')}
        action={<button onClick={() => openModal()} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16} />{t('goals.add')}</button>} />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((i) => <div key={i} className="card h-40 animate-pulse" />)}</div>
      ) : goals.length === 0 ? (
        <EmptyState emoji="🐷" title={t('goals.empty')} hint={t('goals.emptyHint')} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {goals.map((g) => {
            const pct = g.targetAmount > 0 ? (g.savedAmount / g.targetAmount) * 100 : 0;
            const done = pct >= 100;
            const dl = g.deadline ? daysLeft(g.deadline) : null;
            return (
              <div key={g._id} className="card !p-5 group">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{g.name}</h3>
                    {g.deadline && (
                      <p className={`text-xs mt-0.5 ${dl < 0 && !done ? 'text-red-500' : 'text-slate-400'}`}>
                        {formatDate(g.deadline)} · {done ? '' : dl < 0 ? t('goals.overdue') : t('goals.daysLeft', { n: dl })}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(g)} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-white/10 text-slate-500"><Pencil size={14} /></button>
                    <button onClick={() => setDel(g)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-500 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
                <ProgressBar percent={pct} color={done ? '#10b981' : g.color || COLORS[0]} />
                <div className="flex justify-between items-baseline mt-3 text-sm">
                  <span className="text-slate-500"><b className="font-amount text-slate-900 dark:text-white">{formatCurrency(g.savedAmount)}</b> / {formatCurrency(g.targetAmount)}</span>
                  <span className="font-bold text-brand-600 dark:text-brand-300">{Math.round(pct)}%</span>
                </div>
                {done && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">{t('goals.reached')}</p>}
                <button onClick={() => { setContrib(g); setContribForm({ amount: '', mode: 'deposit' }); }}
                  className="btn-secondary w-full mt-4 text-sm !py-2 flex items-center justify-center gap-2">
                  <PiggyBank size={15} /> {t('goals.manage')}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modal !== null} onClose={() => setModal(null)} title={modal?._id ? t('goals.edit') : t('goals.add')}>
        <form onSubmit={save} className="space-y-4">
          <Field label={t('common.name')}><input className="input" value={form.name} maxLength={60} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('goals.target')}><input type="number" min="0.01" step="0.01" className="input font-amount" value={form.targetAmount} onChange={(e) => setForm((p) => ({ ...p, targetAmount: e.target.value }))} /></Field>
            <Field label={t('goals.saved')}><input type="number" min="0" step="0.01" className="input font-amount" value={form.savedAmount} onChange={(e) => setForm((p) => ({ ...p, savedAmount: e.target.value }))} /></Field>
          </div>
          <Field label={`${t('goals.deadline')} (${t('common.optional')})`}><input type="date" className="input" value={form.deadline} onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))} /></Field>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button type="button" key={c} onClick={() => setForm((p) => ({ ...p, color: c }))}
                className={`w-7 h-7 rounded-full ring-offset-2 dark:ring-offset-slate-900 ${form.color === c ? 'ring-2 ring-brand-500' : ''}`} style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(contrib)} onClose={() => setContrib(null)} title={contrib?.name || ''}>
        <form onSubmit={submitContrib} className="space-y-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
            {['deposit', 'withdraw'].map((m) => (
              <button type="button" key={m} onClick={() => setContribForm((p) => ({ ...p, mode: m }))}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${contribForm.mode === m ? (m === 'deposit' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white') : 'text-slate-500'}`}>
                {t(`goals.${m}`)}
              </button>
            ))}
          </div>
          <Field label={t('common.amount')}>
            <input type="number" min="0.01" step="0.01" autoFocus className="input font-amount" value={contribForm.amount} onChange={(e) => setContribForm((p) => ({ ...p, amount: e.target.value }))} />
          </Field>
          <div className="flex gap-3">
            <button type="button" onClick={() => setContrib(null)} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{t('common.save')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={Boolean(del)} onClose={() => setDel(null)} onConfirm={remove} title={t('common.delete')}
        message={del ? `${del.name} — ${t('common.confirmDelete')}` : ''} />
    </div>
  );
};

export default Goals;
