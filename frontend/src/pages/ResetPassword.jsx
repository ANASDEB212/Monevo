import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthCard from '../components/Auth/AuthCard';
import { authAPI } from '../services/api';
import { useLang } from '../context/LanguageContext';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { t } = useLang();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 6) return toast.error(t('set.passwordShort'));
    if (pw !== pw2) return toast.error(t('set.passwordMismatch'));
    setLoading(true);
    try {
      await authAPI.resetPassword(token, pw);
      toast.success(t('auth.resetDone'));
      navigate('/login');
    } catch (err) { toast.error(err.response?.data?.message || t('common.error')); }
    finally { setLoading(false); }
  };

  return (
    <AuthCard title={t('auth.resetTitle')}>
      <form onSubmit={submit} className="space-y-4">
        <input type="password" className="input" placeholder={t('set.newPassword')} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
        <input type="password" className="input" placeholder={t('set.confirmPassword')} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
        <button disabled={loading} className="btn-primary w-full disabled:opacity-60">{t('auth.resetBtn')}</button>
      </form>
      <p className="text-center text-sm mt-6"><Link to="/login" className="text-brand-600 dark:text-brand-300 font-semibold">{t('auth.backToLogin')}</Link></p>
    </AuthCard>
  );
};

export default ResetPassword;
