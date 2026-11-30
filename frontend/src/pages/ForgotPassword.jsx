import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthCard from '../components/Auth/AuthCard';
import { authAPI } from '../services/api';
import { useLang } from '../context/LanguageContext';

const ForgotPassword = () => {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) return toast.error('Invalid email');
    setLoading(true);
    try { await authAPI.forgotPassword(email); setSent(true); }
    catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setLoading(false); }
  };

  return (
    <AuthCard title={t('auth.forgotTitle')} subtitle={sent ? undefined : t('auth.forgotHint')}>
      {sent ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4">{t('auth.linkSent')}</p>
      ) : (
        <form onSubmit={submit} className="space-y-5" noValidate>
          <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button disabled={loading} className="btn-primary w-full disabled:opacity-60">{t('auth.sendLink')}</button>
        </form>
      )}
      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-brand-600 dark:text-brand-300 font-semibold">{t('auth.backToLogin')}</Link>
      </p>
    </AuthCard>
  );
};

export default ForgotPassword;
