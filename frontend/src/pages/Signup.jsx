import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import Logo from '../components/Brand/Logo';
import WaveBackground from '../components/Brand/WaveBackground';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await signup({ name: form.name, email: form.email, password: form.password });
      toast.success('Account created! Welcome to Monevo 🎉');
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
      <WaveBackground />

      <div className="relative w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        <div className="bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl border border-brand-100 dark:border-white/10 rounded-3xl p-8 shadow-card">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">Create account</h1>
          <p className="text-slate-500 text-sm mb-8">Start tracking your finances today</p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {[
              { label: 'Full Name', name: 'name', type: 'text', placeholder: 'Manish Kumar' },
              { label: 'Email', name: 'email', type: 'email', placeholder: 'you@example.com' },
            ].map(({ label, name, type, placeholder }) => (
              <div key={name}>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-300 mb-1.5">{label}</label>
                <input
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  className={`w-full px-4 py-3 rounded-2xl bg-white dark:bg-white/5 border ${
                    errors[name] ? 'border-red-400' : 'border-brand-100 dark:border-white/10'
                  } text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/70 transition-all text-sm`}
                />
                {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
              </div>
            ))}

            {['password', 'confirmPassword'].map((field) => (
              <div key={field}>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-300 mb-1.5">
                  {field === 'password' ? 'Password' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name={field}
                    value={form[field]}
                    onChange={handleChange}
                    placeholder={field === 'password' ? 'Min. 6 characters' : 'Repeat password'}
                    className={`w-full px-4 py-3 pr-12 rounded-2xl bg-white dark:bg-white/5 border ${
                      errors[field] ? 'border-red-400' : 'border-brand-100 dark:border-white/10'
                    } text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/70 transition-all text-sm`}
                  />
                  {field === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  )}
                </div>
                {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-br from-brand-600 to-brand-800 hover:from-brand-500 hover:to-brand-700 shadow-glow disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-2xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Creating account…
                </>
              ) : 'Create account'}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 dark:text-brand-300 hover:text-brand-800 font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
