import { useState } from 'react';
import { MailWarning } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';

const VerifyBanner = () => {
  const { user } = useAuth();
  const { t } = useLang();
  const [sending, setSending] = useState(false);
  if (!user || user.emailVerified !== false) return null;

  const resend = async () => {
    setSending(true);
    try { await authAPI.resendVerification(); toast.success(t('auth.resent')); }
    catch (e) { toast.error(e.response?.data?.message || t('common.error')); }
    finally { setSending(false); }
  };

  return (
    <div className="bg-amber-50 dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/20 px-4 lg:px-8 py-2 flex items-center gap-3 text-sm text-amber-800 dark:text-amber-200">
      <MailWarning size={16} className="flex-shrink-0" />
      <span className="flex-1">{t('auth.verifyBanner')}</span>
      <button onClick={resend} disabled={sending} className="font-semibold underline disabled:opacity-60">{t('auth.resend')}</button>
    </div>
  );
};

export default VerifyBanner;
