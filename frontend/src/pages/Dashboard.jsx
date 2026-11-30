import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { WalletIllustration } from '../components/Brand/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useTransactions } from '../context/TransactionContext';
import { useAnalytics } from '../hooks/useAnalytics';
import StatsGrid from '../components/Dashboard/StatsGrid';
import OverviewChart from '../components/Dashboard/OverviewChart';
import CategoryBreakdown from '../components/Dashboard/CategoryBreakdown';
import RecentTransactions from '../components/Dashboard/RecentTransactions';
import TransactionModal from '../components/Modals/TransactionModal';
import { getGreeting, getCurrentMonthYear } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useLang();
  const { transactions, fetchTransactions, addTransaction } = useTransactions();
  const { month, year } = getCurrentMonthYear();
  const { summary, monthlyData, categories, loading: analyticsLoading, refetch } = useAnalytics(month, year);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchTransactions({ limit: 10, sort: '-date' });
  }, []);

  const handleAddTransaction = async (data) => {
    await addTransaction(data);
    // Refresh analytics after adding
    refetch();
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      {/* Hero greeting */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
        <div className="hero-banner relative flex-1 overflow-hidden rounded-3xl px-8 py-8 min-h-[170px] flex items-center shadow-glow">
          <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 800 200" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M0 140 C150 60 280 190 430 120 C560 60 650 150 800 70 L800 200 L0 200 Z" fill="#a98cff" fillOpacity="0.35" />
            <path d="M300 0 C380 70 500 20 580 80 C660 140 740 90 800 120 L800 0 Z" fill="#c9b6ff" fillOpacity="0.25" />
          </svg>
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              {getGreeting(t)}, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-brand-100 text-sm sm:text-base mt-1.5">
              {t('dash.overview')}
            </p>
          </div>
          <WalletIllustration className="hidden sm:block absolute right-8 bottom-3 h-36 animate-float" />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn-primary hidden lg:flex items-center justify-center gap-2 text-sm px-7 py-4 whitespace-nowrap"
        >
          <Plus size={18} />
          {t('dash.addTransaction')}
        </button>
      </div>

      {/* Stats cards */}
      <StatsGrid summary={summary} loading={analyticsLoading} />

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <div className="xl:col-span-2">
          <OverviewChart data={monthlyData} loading={analyticsLoading} />
        </div>
        <CategoryBreakdown
          categories={categories}
          totalExpenses={summary?.expenses || 0}
          loading={analyticsLoading}
        />
      </div>

      {/* Recent transactions */}
      <RecentTransactions transactions={transactions} loading={false} />

      {/* Add transaction modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddTransaction}
      />

      {/* Floating action button (mobile) */}
      <button
        onClick={() => setModalOpen(true)}
        className="fixed bottom-6 end-6 lg:hidden w-14 h-14 bg-gradient-to-br from-brand-600 to-brand-800 text-white rounded-full shadow-glow flex items-center justify-center transition-all active:scale-95 z-10"
      >
        <Plus size={24} />
      </button>
    </div>
  );
};

export default Dashboard;
