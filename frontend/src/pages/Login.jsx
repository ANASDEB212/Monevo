import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import Logo from '../components/Brand/Logo';
import WaveBackground from '../components/Brand/WaveBackground';

const Login = () => {
  const { login } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back! 👋');
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      const msg =
        data?.message ||
        data?.errors?.[0]?.msg ||
        (err.response
          ? `Server error (${err.response.status}). Please check the backend logs.`
          : 'Cannot reach the server. Is the backend running?');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
      {/* Background decoration */}
      <WaveBackground />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        <div className="bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl border border-brand-100 dark:border-white/10 rounded-3xl p-8 shadow-card">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">{t('auth.welcome')}</h1>
          <p className="text-slate-500 text-sm mb-8">{t('auth.signinSub')}</p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-300 mb-1.5">{t('auth.email')}</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`w-full px-4 py-3 rounded-2xl bg-white dark:bg-white/5 border ${
                  errors.email ? 'border-red-400' : 'border-brand-100 dark:border-white/10'
                } text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/70 transition-all text-sm`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-300 mb-1.5">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`w-full px-4 py-3 pe-12 rounded-2xl bg-white dark:bg-white/5 border ${
                    errors.password ? 'border-red-400' : 'border-brand-100 dark:border-white/10'
                  } text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/70 transition-all text-sm`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              <div className="mt-2 text-end">
                <Link to="/forgot-password" className="text-xs text-brand-600 dark:text-brand-300 hover:text-brand-800 font-semibold">{t('auth.forgot')}</Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-br from-brand-600 to-brand-800 hover:from-brand-500 hover:to-brand-700 shadow-glow disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-2xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : t('auth.signin')}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand-600 dark:text-brand-300 hover:text-brand-800 font-semibold transition-colors">
              Create one
            </Link>
          </p>
        </div>

        {/* Demo credentials hint */}
        <p className="text-center text-slate-500 text-xs mt-4">
          No account? <Link to="/signup" className="text-brand-600 hover:text-brand-800 font-medium transition-colors">Sign up free</Link> — no credit card required.
        </p>
      </div>
    </div>
  );
};

export default Login;
