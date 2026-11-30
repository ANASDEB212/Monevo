import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../context/LanguageContext';
import { authAPI, categoriesAPI, ratesAPI } from '../services/api';
import { getInitials } from '../utils/helpers';
import { CURRENCIES } from '../utils/currencies';
import { LANGUAGES } from '../i18n/translations';
import { Moon, Sun, User, Shield, Languages, Tags, ArrowRightLeft, X, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const SectionTitle = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
    <Icon size={18} className="text-slate-500" />
    <h3 className="font-bold text-slate-900 dark:text-white">{children}</h3>
  </div>
);

const CAT_COLORS = ['#8b5cf6', '#10b981', '#f97316', '#3b82f6', '#f43f5e', '#06b6d4', '#eab308'];
const currencyLabel = ([code, symbol, name]) => `${name} (${code}) - ${symbol}`;

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { t, lang, setLang } = useLang();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    currency: user?.currency || 'USD',
    monthlyBudget: user?.monthlyBudget || '',
  });
  const [convertAmounts, setConvertAmounts] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);

  const [catForm, setCatForm] = useState({ name: '', type: 'expense', color: CAT_COLORS[0] });
  const [conv, setConv] = useState({ amount: '100', from: user?.currency || 'USD', to: 'USD', result: null, rate: null, loading: false });

  const currencyChanged = profileForm.currency !== (user?.currency || 'USD');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return toast.error('Name is required');
    setProfileLoading(true);
    try {
      const { data } = await authAPI.updateProfile({
        ...profileForm,
        monthlyBudget: profileForm.monthlyBudget === '' ? 0 : Number(profileForm.monthlyBudget),
        convertAmounts: currencyChanged && convertAmounts,
      });
      updateUser(data.user);
      setConvertAmounts(false);
      setProfileForm((p) => ({ ...p, monthlyBudget: data.user.monthlyBudget || '' }));
      toast.success(t('set.profileUpdated'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setProfileLoading(false);
    }
  };

  const changeLanguage = async (code) => {
    setLang(code);
    try {
      const { data } = await authAPI.updateProfile({ language: code });
      updateUser(data.user);
    } catch { /* local preference still applies */ }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 6) return toast.error(t('set.passwordShort'));
    if (pw.newPassword !== pw.confirmPassword) return toast.error(t('set.passwordMismatch'));
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success(t('set.passwordChanged'));
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setPwLoading(false);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    try {
      const { data } = await categoriesAPI.create({ ...catForm, name: catForm.name.trim() });
      updateUser({ ...user, customCategories: data.categories });
      setCatForm((p) => ({ ...p, name: '' }));
      toast.success(t('set.catAdded'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const removeCategory = async (id) => {
    try {
      const { data } = await categoriesAPI.delete(id);
      updateUser({ ...user, customCategories: data.categories });
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const runConvert = async (e) => {
    e.preventDefault();
    const amount = parseFloat(conv.amount);
    if (!(amount >= 0)) return;
    setConv((c) => ({ ...c, loading: true }));
    try {
      const { data } = await ratesAPI.convert(conv.from, conv.to, amount);
      setConv((c) => ({ ...c, result: data.result, rate: data.rate, loading: false }));
    } catch (err) {
      setConv((c) => ({ ...c, loading: false, result: null, rate: null }));
      toast.error(err.response?.data?.message || t('set.rateFail'));
    }
  };

  const symbolOf = (code) => CURRENCIES.find((c) => c[0] === code)?.[1] || code;

  return (
    <div className="p-4 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('set.title')}</h2>
        <p className="text-slate-400 text-sm mt-0.5">{t('set.subtitle')}</p>
      </div>

      {/* Profile */}
      <div className="card mb-6">
        <SectionTitle icon={User}>{t('set.profile')}</SectionTitle>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-3xl flex items-center justify-center text-white text-xl font-bold shadow-lg">
            {getInitials(user?.name)}
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Member since {new Date(user?.createdAt).toLocaleDateString(lang, { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="label">{t('set.fullName')}</label>
            <input type="text" value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} className="input" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('set.currency')}</label>
              <select value={profileForm.currency} onChange={(e) => setProfileForm((p) => ({ ...p, currency: e.target.value }))} className="input">
                {CURRENCIES.map((c) => <option key={c[0]} value={c[0]}>{currencyLabel(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('set.monthlyBudget')}</label>
              <input type="number" value={profileForm.monthlyBudget} onChange={(e) => setProfileForm((p) => ({ ...p, monthlyBudget: e.target.value }))}
                className="input font-amount" placeholder="0.00" min="0" step="0.01" />
            </div>
          </div>

          {currencyChanged && (
            <label className="flex items-start gap-3 p-3 rounded-2xl bg-brand-50 dark:bg-white/5 border border-brand-100 dark:border-white/10 cursor-pointer">
              <input type="checkbox" checked={convertAmounts} onChange={(e) => setConvertAmounts(e.target.checked)} className="mt-1 accent-brand-600" />
              <span>
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{t('set.convert')}</span>
                <span className="block text-xs text-slate-500 mt-0.5">{t('set.convertHint')}</span>
              </span>
            </label>
          )}

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={profileLoading} className="btn-primary text-sm flex items-center gap-2">
              {profileLoading && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
              {t('common.saveChanges')}
            </button>
          </div>
        </form>
      </div>

      {/* Converter */}
      <div className="card mb-6">
        <SectionTitle icon={ArrowRightLeft}>{t('set.converter')}</SectionTitle>
        <form onSubmit={runConvert} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
          <div className="col-span-2 sm:col-span-1">
            <label className="label">{t('common.amount')}</label>
            <input type="number" min="0" step="any" className="input font-amount" value={conv.amount} onChange={(e) => setConv((c) => ({ ...c, amount: e.target.value }))} />
          </div>
          <select className="input" value={conv.from} onChange={(e) => setConv((c) => ({ ...c, from: e.target.value }))}>
            {CURRENCIES.map((c) => <option key={c[0]} value={c[0]}>{c[0]} {c[1]}</option>)}
          </select>
          <select className="input" value={conv.to} onChange={(e) => setConv((c) => ({ ...c, to: e.target.value }))}>
            {CURRENCIES.map((c) => <option key={c[0]} value={c[0]}>{c[0]} {c[1]}</option>)}
          </select>
          <button type="submit" disabled={conv.loading} className="btn-primary text-sm col-span-2 sm:col-span-1 disabled:opacity-60">{t('set.convertBtn')}</button>
        </form>
        {conv.result != null && (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            <b className="font-amount text-lg text-slate-900 dark:text-white">{Number(conv.result).toLocaleString('en-US', { maximumFractionDigits: 2 })} {symbolOf(conv.to)}</b>
            <span className="text-slate-400"> · {t('set.rate')}: 1 {conv.from} = {Number(conv.rate).toPrecision(6)} {conv.to}</span>
          </p>
        )}
      </div>

      {/* Language + appearance */}
      <div className="card mb-6">
        <SectionTitle icon={Languages}>{t('set.language')}</SectionTitle>
        <p className="text-xs text-slate-400 mb-3">{t('set.languageHint')}</p>
        <div className="flex flex-wrap gap-2 mb-8">
          {LANGUAGES.map((l) => (
            <button key={l.code} onClick={() => changeLanguage(l.code)}
              className={`px-4 py-2 rounded-2xl text-sm font-semibold border transition-all ${lang === l.code
                ? 'bg-brand-600 text-white border-brand-600 shadow-glow'
                : 'border-brand-100 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-white/5'}`}>
              {l.label}
            </button>
          ))}
        </div>

        <SectionTitle icon={dark ? Moon : Sun}>{t('set.appearance')}</SectionTitle>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{t('set.darkMode')}</p>
            <p className="text-xs text-slate-400 mt-0.5">{t('set.darkModeHint')}</p>
          </div>
          <button onClick={toggleTheme} dir="ltr" className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${dark ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
            <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${dark ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* Custom categories */}
      <div className="card mb-6">
        <SectionTitle icon={Tags}>{t('set.categories')}</SectionTitle>
        <p className="text-xs text-slate-400 mb-4">{t('set.categoriesHint')}</p>
        <form onSubmit={addCategory} className="flex flex-wrap gap-2 mb-4">
          <input className="input flex-1 min-w-[140px]" maxLength={30} placeholder={t('set.newCategory')} value={catForm.name} onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))} />
          <select className="input !w-auto" value={catForm.type} onChange={(e) => setCatForm((p) => ({ ...p, type: e.target.value }))}>
            <option value="expense">{t('common.expense')}</option>
            <option value="income">{t('common.income')}</option>
          </select>
          <button type="submit" className="btn-primary text-sm">{t('common.add')}</button>
          <div className="w-full flex gap-2">
            {CAT_COLORS.map((c) => (
              <button type="button" key={c} onClick={() => setCatForm((p) => ({ ...p, color: c }))}
                className={`w-6 h-6 rounded-full ring-offset-2 dark:ring-offset-slate-900 ${catForm.color === c ? 'ring-2 ring-brand-500' : ''}`} style={{ backgroundColor: c }} />
            ))}
          </div>
        </form>
        <div className="flex flex-wrap gap-2">
          {(user?.customCategories || []).map((c) => (
            <span key={c._id} className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: c.color || '#8b5cf6' }}>
              {c.name} <span className="opacity-70 font-normal">· {t(`common.${c.type}`)}</span>
              <button onClick={() => removeCategory(c._id)} aria-label={t('common.delete')} className="hover:bg-black/20 rounded-full p-0.5"><X size={12} /></button>
            </span>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="card">
        <SectionTitle icon={Shield}>{t('set.security')}</SectionTitle>
        <div className={`flex items-center gap-2 text-sm mb-6 ${user?.emailVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
          <BadgeCheck size={16} /> {user?.emailVerified ? t('set.verified') : t('set.notVerified')}
        </div>
        <h4 className="font-semibold text-slate-900 dark:text-white mb-3 text-sm">{t('set.password')}</h4>
        <form onSubmit={changePassword} className="space-y-3">
          <input type="password" className="input" placeholder={t('set.currentPassword')} autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} />
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="password" className="input" placeholder={t('set.newPassword')} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} />
            <input type="password" className="input" placeholder={t('set.confirmPassword')} autoComplete="new-password" value={pw.confirmPassword} onChange={(e) => setPw((p) => ({ ...p, confirmPassword: e.target.value }))} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={pwLoading || !pw.currentPassword} className="btn-primary text-sm disabled:opacity-60">{t('set.password')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
