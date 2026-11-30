import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, ArrowLeftRight, Wallet, Landmark, CreditCard, PiggyBank, CircleDollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { accountsAPI } from '../services/api';
import { useAccounts } from '../hooks/useAccounts';
import { useLang } from '../context/LanguageContext';
import Modal, { Field, EmptyState, PageHeader } from '../components/ui/Modal';
import ConfirmModal from '../components/Modals/ConfirmModal';
import { formatCurrency, formatDate, toInputDate } from '../utils/helpers';

const TYPES = { cash: Wallet, bank: Landmark, card: CreditCard, savings: PiggyBank, other: CircleDollarSign };
const COLORS = ['#8b5cf6', '#10b981', '#f97316', '#3b82f6', '#f43f5e', '#06b6d4'];

const Accounts = () => {
  const { t } = useLang();
  const { accounts, loading, refetch } = useAccounts();
  const [transfers, setTransfers] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'bank', initialBalance: '', color: COLORS[0] });
  const [tModal, setTModal] = useState(false);
  const [tForm, setTForm] = useState({ from: '', to: '', amount: '', date: toInputDate(new Date()), note: '' });
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadTransfers = async () => {
    try { const { data } = await accountsAPI.getTransfers(); setTransfers(data.transfers || []); } catch { /* ignore */ }
  };
  useEffect(() => { loadTransfers(); }, []);

  const byId = useMemo(() => Object.fromEntries(accounts.map((a) => [a._id, a])), [accounts]);
  const total = accounts.reduce((s, a) => s + (a.balance || 0), 0);

  const openModal = (a = {}) => {
    setForm({ name: a.name || '', type: a.type || 'bank', initialBalance: a.initialBalance != null ? String(a.initialBalance) : '', color: a.color || COLORS[0] });
    setModal(a);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error(t('common.error'));
    setSaving(true);
    const payload = { name: form.name.trim(), type: form.type, initialBalance: parseFloat(form.initialBalance) || 0, color: form.color };
    try {
      if (modal._id) await accountsAPI.update(modal._id, payload); else await accountsAPI.create(payload);
      toast.success(t('common.saved'));
      setModal(null); refetch();
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setSaving(false); }
  };

  const doTransfer = async (e) => {
    e.preventDefault();
    if (!tForm.from || !tForm.to || tForm.from === tForm.to) return toast.error(t('acc.diff'));
    if (!(parseFloat(tForm.amount) > 0)) return toast.error(t('tx.validAmount'));
    setSaving(true);
    try {
      await accountsAPI.transfer({ ...tForm, amount: parseFloat(tForm.amount) });
      toast.success(t('acc.done'));
      setTModal(false); refetch(); loadTransfers();
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    try { await accountsAPI.delete(del._id); toast.success(t('common.deleted')); setDel(null); refetch(); loadTransfers(); }
    catch { toast.error(t('common.error')); }
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <PageHeader title={t('acc.title')} subtitle={t('acc.subtitle')}
        action={
          <div className="flex gap-2">
            {accounts.length > 1 && (
              <button onClick={() => { setTForm({ from: accounts[0]._id, to: accounts[1]._id, amount: '', date: toInputDate(new Date()), note: '' }); setTModal(true); }}
                className="btn-secondary flex items-center gap-2 text-sm"><ArrowLeftRight size={16} /><span className="hidden sm:inline">{t('acc.transfer')}</span></button>
            )}
            <button onClick={() => openModal()} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16} /><span className="hidden sm:inline">{t('acc.add')}</span></button>
          </div>
        } />

      {loading && accounts.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((i) => <div key={i} className="card h-28 animate-pulse" />)}</div>
      ) : accounts.length === 0 ? (
        <EmptyState emoji="🏦" title={t('acc.empty')} hint={t('acc.emptyHint')} />
      ) : (
        <>
          <div className="hero-banner rounded-3xl px-6 py-5 mb-5 shadow-glow text-white">
            <p className="text-brand-100 text-sm">{t('acc.total')}</p>
            <p className="text-3xl font-extrabold font-amount mt-1">{formatCurrency(total)}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {accounts.map((a) => {
              const Icon = TYPES[a.type] || Wallet;
              return (
                <div key={a._id} className="card !p-5 group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: a.color || COLORS[0] }}><Icon size={18} /></div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{a.name}</h3>
                        <p className="text-xs text-slate-400">{t(`acc.${a.type}`)}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openModal(a)} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-white/10 text-slate-500"><Pencil size={14} /></button>
                      <button onClick={() => setDel(a)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-500 hover:text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <p className={`text-2xl font-extrabold font-amount mt-4 ${a.balance < 0 ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>{formatCurrency(a.balance)}</p>
                </div>
              );
            })}
          </div>

          <div className="card mt-6">
            <h3 className="font-bold text-slate-900 dark:text-white mb-3">{t('acc.transfers')}</h3>
            {transfers.length === 0 ? <p className="text-sm text-slate-400">{t('acc.noTransfers')}</p> : (
              <ul className="divide-y divide-brand-50 dark:divide-white/5">
                {transfers.map((tr) => (
                  <li key={tr._id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      {byId[tr.from]?.name || '—'} → {byId[tr.to]?.name || '—'}
                      {tr.note && <span className="text-slate-400"> · {tr.note}</span>}
                    </span>
                    <span className="text-right whitespace-nowrap">
                      <b className="font-amount">{formatCurrency(tr.amount)}</b>
                      <span className="block text-xs text-slate-400">{formatDate(tr.date)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <Modal isOpen={modal !== null} onClose={() => setModal(null)} title={modal?._id ? t('acc.edit') : t('acc.add')}>
        <form onSubmit={save} className="space-y-4">
          <Field label={t('common.name')}><input className="input" maxLength={40} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="CIH, Attijariwafa, Cash…" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('acc.type')}>
              <select className="input" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
                {Object.keys(TYPES).map((k) => <option key={k} value={k}>{t(`acc.${k}`)}</option>)}
              </select>
            </Field>
            <Field label={t('acc.initial')}><input type="number" step="0.01" className="input font-amount" value={form.initialBalance} onChange={(e) => setForm((p) => ({ ...p, initialBalance: e.target.value }))} /></Field>
          </div>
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

      <Modal isOpen={tModal} onClose={() => setTModal(false)} title={t('acc.transfer')}>
        <form onSubmit={doTransfer} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('acc.from')}>
              <select className="input" value={tForm.from} onChange={(e) => setTForm((p) => ({ ...p, from: e.target.value }))}>
                {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </Field>
            <Field label={t('acc.to')}>
              <select className="input" value={tForm.to} onChange={(e) => setTForm((p) => ({ ...p, to: e.target.value }))}>
                {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('common.amount')}><input type="number" min="0.01" step="0.01" className="input font-amount" value={tForm.amount} onChange={(e) => setTForm((p) => ({ ...p, amount: e.target.value }))} /></Field>
            <Field label={t('common.date')}><input type="date" className="input" value={tForm.date} onChange={(e) => setTForm((p) => ({ ...p, date: e.target.value }))} /></Field>
          </div>
          <Field label={`${t('acc.note')} (${t('common.optional')})`}><input className="input" maxLength={100} value={tForm.note} onChange={(e) => setTForm((p) => ({ ...p, note: e.target.value }))} /></Field>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setTModal(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{t('acc.transfer')}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={Boolean(del)} onClose={() => setDel(null)} onConfirm={remove} title={t('common.delete')}
        message={del ? `${del.name} — ${t('acc.deleteWarn')}` : ''} />
    </div>
  );
};

export default Accounts;
