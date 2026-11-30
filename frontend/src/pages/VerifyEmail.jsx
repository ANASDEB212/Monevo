import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthCard from '../components/Auth/AuthCard';
import { authAPI } from '../services/api';
import { useLang } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const VerifyEmail = () => {
  const { token } = useParams();
  const { t } = useLang();
  const { user, updateUser } = useAuth();
  const [state, setState] = useState('loading'); // loading | ok | fail
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // StrictMode double-run guard: the token is single-use
    ran.current = true;
    authAPI.verifyEmail(token)
      .then(() => { setState('ok'); if (user) updateUser({ ...user, emailVerified: true }); })
      .catch(() => setState('fail'));
  }, []); // eslint-disable-line

  return (
    <AuthCard title={state === 'loading' ? t('auth.verifying') : state === 'ok' ? t('auth.verified') : t('auth.verifyFail')}>
      <p className="text-center text-sm mt-2">
        <Link to="/dashboard" className="text-brand-600 dark:text-brand-300 font-semibold">{t('nav.dashboard')}</Link>
      </p>
    </AuthCard>
  );
};

export default VerifyEmail;
