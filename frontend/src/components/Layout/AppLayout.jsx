import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLang } from '../../context/LanguageContext';
import NotificationsBell from '../Notifications/NotificationsBell';
import VerifyBanner from '../Auth/VerifyBanner';
import {
  LayoutDashboard, ArrowLeftRight, BarChart3, Settings,
  Moon, Sun, LogOut, Menu, X, ChevronDown, Target, PiggyBank, Landmark, Repeat, WifiOff
} from 'lucide-react';
import { getInitials } from '../../utils/helpers';
import Logo from '../Brand/Logo';
import WaveBackground from '../Brand/WaveBackground';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, key: 'nav.transactions' },
  { to: '/budgets', icon: Target, key: 'nav.budgets' },
  { to: '/goals', icon: PiggyBank, key: 'nav.goals' },
  { to: '/accounts', icon: Landmark, key: 'nav.accounts' },
  { to: '/recurring', icon: Repeat, key: 'nav.recurring' },
  { to: '/analytics', icon: BarChart3, key: 'nav.analytics' },
  { to: '/settings', icon: Settings, key: 'nav.settings' },
];

const Avatar = ({ name, className = 'w-9 h-9 text-xs' }) => (
  <div className={`${className} bg-gradient-to-br from-brand-500 to-brand-800 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 shadow-sm`}>
    {getInitials(name)}
  </div>
);

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const { t } = useLang();
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const activeNav = NAV_ITEMS.find((n) => location.pathname.startsWith(n.to));
  const pageTitle = activeNav ? t(activeNav.key) : 'Monevo';

  return (
    <div className="relative flex h-screen overflow-hidden">
      <WaveBackground />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-brand-950/50 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 start-0 z-30 w-72 glass border-e border-brand-100/70 dark:border-white/5 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center px-7 pt-7 pb-6">
          <Logo />
          <button
            className="ms-auto lg:hidden text-slate-400 hover:text-slate-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 pt-6 space-y-2 overflow-y-auto">
          {NAV_ITEMS.map(({ to, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-100/80 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200 shadow-sm'
                    : 'text-slate-800 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/5 hover:text-brand-700 dark:hover:text-white'
                }`
              }
            >
              <Icon size={20} strokeWidth={1.9} />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        {/* User card */}
        <div className="p-4">
          <div className="flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/80 dark:bg-white/5 border border-brand-100/70 dark:border-white/5 shadow-card">
            <Avatar name={user?.name} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate uppercase">{user?.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              title={t('common.logout')}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header bar */}
        <header className="glass border-b border-brand-100/60 dark:border-white/5 px-4 lg:px-8 h-[72px] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white p-1"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-brand-600 dark:text-brand-300 hover:bg-brand-100/70 dark:hover:bg-white/10 transition-all"
              title={t('set.darkMode')}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <NotificationsBell />

            {/* Profile dropdown */}
            <div className="relative ml-1">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-1 pr-2 py-1.5 rounded-xl hover:bg-brand-100/70 dark:hover:bg-white/10 transition-all"
              >
                <Avatar name={user?.name} className="w-8 h-8 text-xs" />
                <span className="hidden sm:block text-sm font-bold text-slate-900 dark:text-slate-200 uppercase">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} className="text-slate-500" />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute end-0 mt-2 w-52 bg-white dark:bg-slate-800 rounded-2xl shadow-card border border-brand-100 dark:border-white/10 z-20 py-1 overflow-hidden">
                    <div className="px-4 py-3 border-b border-brand-100/70 dark:border-white/10">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <NavLink
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-white/5"
                    >
                      <Settings size={14} />
                      {t('nav.settings')}
                    </NavLink>
                    <button
                      onClick={() => { logout(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <LogOut size={14} />
                      {t('common.logout')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {offline && (
          <div className="bg-slate-800 text-white text-xs px-4 py-1.5 flex items-center gap-2"><WifiOff size={13} />{t('offline')}</div>
        )}
        <VerifyBanner />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
