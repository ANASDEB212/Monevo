import { useState, useEffect, useRef } from 'react';
import { X, Paperclip, Trash2 } from 'lucide-react';
import { getIncomeCategories, getExpenseCategories, toInputDate, getCurrencySymbol } from '../../utils/helpers';
import { imageToDataUrl } from '../../utils/export';
import { useLang } from '../../context/LanguageContext';
import { useAccounts } from '../../hooks/useAccounts';
import toast from 'react-hot-toast';

const emptyForm = () => ({
  amount: '', category: '', description: '', date: toInputDate(new Date()),
  notes: '', tags: [], account: '', receipt: '',
});

const TransactionModal = ({ isOpen, onClose, onSubmit, editData = null }) => {
  const { t, tc } = useLang();
  const isEdit = Boolean(editData);
  const [type, setType] = useState('expense');
  const [form, setForm] = useState(emptyForm());
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);
  const { accounts } = useAccounts(isOpen);

  // Pre-fill form when editing
  useEffect(() => {
    if (editData) {
      setType(editData.type);
      setForm({
        amount: String(editData.amount),
        category: editData.category,
        description: editData.description || '',
        date: toInputDate(editData.date),
        notes: editData.notes || '',
        tags: editData.tags || [],
        account: editData.account || '',
        receipt: editData.receipt || '',
      });
    } else {
      setType('expense');
      setForm(emptyForm());
    }
    setTagInput('');
    setErrors({});
  }, [editData, isOpen]);

  const categories = type === 'income' ? getIncomeCategories() : getExpenseCategories();

  const validate = () => {
    const errs = {};
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) errs.amount = t('tx.validAmount');
    if (!form.category) errs.category = t('tx.selectCategory');
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        type,
        amount: parseFloat(form.amount),
        account: form.account || null,
        // on edit, an empty receipt means "remove"
        receipt: form.receipt || (isEdit ? null : undefined),
      };
      await onSubmit(payload);
      toast.success(isEdit ? t('tx.updated') : t('tx.added'));
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const addTag = (raw) => {
    const tag = raw.trim().replace(/^#/, '').toLowerCase().slice(0, 30);
    if (!tag || form.tags.includes(tag) || form.tags.length >= 10) return;
    setForm((p) => ({ ...p, tags: [...p.tags, tag] }));
  };

  const onTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === '،') {
      e.preventDefault();
      addTag(tagInput);
      setTagInput('');
    } else if (e.key === 'Backspace' && !tagInput && form.tags.length) {
      setForm((p) => ({ ...p, tags: p.tags.slice(0, -1) }));
    }
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error(t('tx.imageOnly'));
    try {
      const dataUrl = await imageToDataUrl(file);
      setForm((p) => ({ ...p, receipt: dataUrl }));
    } catch {
      toast.error(t('tx.imageOnly'));
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-panel bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {isEdit ? t('tx.edit') : t('tx.add')}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {!isEdit && (
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
              {['income', 'expense'].map((ty) => (
                <button
                  key={ty}
                  type="button"
                  onClick={() => { setType(ty); setForm((prev) => ({ ...prev, category: '' })); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                    type === ty
                      ? ty === 'income' ? 'bg-emerald-500 text-white shadow-sm' : 'bg-red-500 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {ty === 'income' ? `+ ${t('common.income')}` : `− ${t('common.expense')}`}
                </button>
              ))}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="label">{t('common.amount')}</label>
            <div className="relative">
              <span className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                {getCurrencySymbol()}
              </span>
              <input
                type="number" name="amount" value={form.amount} onChange={handleChange}
                placeholder="0.00" min="0.01" step="0.01"
                className={`input ps-12 font-amount ${errors.amount ? 'border-red-400 focus:ring-red-300' : ''}`}
              />
            </div>
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="label">{t('common.category')}</label>
            <select name="category" value={form.category} onChange={handleChange}
              className={`input ${errors.category ? 'border-red-400 focus:ring-red-300' : ''}`}>
              <option value="">{t('tx.selectCategory')}</option>
              {categories.map((cat) => <option key={cat} value={cat}>{tc(cat)}</option>)}
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
          </div>

          {/* Account */}
          {accounts.length > 0 && (
            <div>
              <label className="label">{t('tx.account')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
              <select name="account" value={form.account} onChange={handleChange} className="input">
                <option value="">{t('common.none')}</option>
                {accounts.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="label">{t('common.description')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
            <input type="text" name="description" value={form.description} onChange={handleChange}
              placeholder="e.g. Grocery shopping, Netflix…" className="input" maxLength={200} />
          </div>

          {/* Date */}
          <div>
            <label className="label">{t('common.date')}</label>
            <input type="date" name="date" value={form.date} onChange={handleChange}
              className={`input ${errors.date ? 'border-red-400 focus:ring-red-300' : ''}`} />
            {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
          </div>

          {/* Tags */}
          <div>
            <label className="label">{t('tx.tags')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
            <div className="input flex flex-wrap items-center gap-1.5 !py-2">
              {form.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1 bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200 text-xs font-semibold px-2 py-1 rounded-full">
                  #{tag}
                  <button type="button" onClick={() => setForm((p) => ({ ...p, tags: p.tags.filter((x) => x !== tag) }))}>
                    <X size={11} />
                  </button>
                </span>
              ))}
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={onTagKey}
                onBlur={() => { addTag(tagInput); setTagInput(''); }}
                placeholder={form.tags.length ? '' : t('tx.tagsHint')}
                className="flex-1 min-w-[90px] bg-transparent outline-none text-sm"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">{t('tx.notes')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} maxLength={500} className="input resize-none" />
          </div>

          {/* Receipt */}
          <div>
            <label className="label">{t('tx.receipt')} <span className="text-slate-400 font-normal">({t('common.optional')})</span></label>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={onFile} className="hidden" />
            {form.receipt ? (
              <div className="flex items-center gap-3">
                <img src={form.receipt} alt="receipt" className="h-16 w-16 rounded-xl object-cover border border-brand-100 dark:border-white/10" />
                <button type="button" onClick={() => setForm((p) => ({ ...p, receipt: '' }))}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                  <Trash2 size={13} /> {t('tx.removeReceipt')}
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary text-sm flex items-center gap-2 !py-2">
                <Paperclip size={15} /> {t('tx.attachReceipt')}
              </button>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">{t('common.cancel')}</button>
            <button
              type="submit" disabled={loading}
              className={`flex-1 py-2.5 rounded-xl font-semibold text-sm text-white transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                type === 'income' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {loading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : isEdit ? t('common.saveChanges') : t('common.add')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
