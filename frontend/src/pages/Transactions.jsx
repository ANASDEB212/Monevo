import { useState, useEffect } from 'react';
import {
  Plus, Search, Filter, Pencil, Trash2,
  ArrowUpRight, ArrowDownRight, X, ChevronLeft, ChevronRight, Download, FileText, Paperclip
} from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import TransactionModal from '../components/Modals/TransactionModal';
import ConfirmModal from '../components/Modals/ConfirmModal';
import { formatCurrency, formatDate, getCategoryColor, getExpenseCategories, getIncomeCategories } from '../utils/helpers';
import { transactionsAPI } from '../services/api';
import { useAccounts } from '../hooks/useAccounts';
import { useLang } from '../context/LanguageContext';
import { downloadCSV, printReport } from '../utils/export';
import { useDebounce } from '../hooks/useDebounce';
import toast from 'react-hot-toast';

const Transactions = () => {
  const {
    transactions, pagination, loading,
    filters, fetchTransactions,
    addTransaction, updateTransaction, deleteTransaction,
    updateFilters, clearFilters,
  } = useTransactions();

  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [receiptView, setReceiptView] = useState(null);
  const { t, tc, lang, dir } = useLang();
  const { accounts } = useAccounts();

  const debouncedSearch = useDebounce(searchInput, 400);

  // Fetch when filters or page change
  useEffect(() => {
    fetchTransactions({ search: debouncedSearch, page });
  }, [filters, debouncedSearch, page]);

  const handleAdd = async (data) => {
    await addTransaction(data);
  };

  const handleEdit = async (data) => {
    await updateTransaction(editData._id, data);
    setEditData(null);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteTransaction(deleteTarget._id);
      toast.success(t('tx.deleted'));
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete transaction');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (transaction) => {
    setEditData(transaction);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditData(null);
  };

  const activeFilterCount = [filters.type, filters.category, filters.startDate, filters.endDate]
    .filter(Boolean).length;

  const allCategories = [...new Set([...getIncomeCategories(), ...getExpenseCategories()])].sort();

  // Export everything that matches the current search + filters (not just this page)
  const fetchAllForExport = async () => {
    const { page: _p, limit: _l, ...rest } = { ...filters, search: debouncedSearch };
    const params = Object.fromEntries(Object.entries(rest).filter(([, v]) => v));
    const { data } = await transactionsAPI.export(params);
    return data.transactions || [];
  };

  const handleExport = async (kind) => {
    const id = toast.loading(t('tx.exporting'));
    try {
      const list = await fetchAllForExport();
      if (list.length === 0) { toast.error(t('tx.exportEmpty'), { id }); return; }
      if (kind === 'csv') {
        downloadCSV(list, Object.fromEntries(accounts.map((a) => [a._id, a])), `monevo-transactions-${new Date().toISOString().slice(0, 10)}.csv`);
      } else {
        const ok = printReport({
          transactions: list, formatCurrency, formatDate, title: t('tx.title'), dir, lang,
          labels: { income: t('common.income'), expense: t('common.expense'), balance: t('stats.balance'), date: t('common.date'), category: t('common.category'), description: t('common.description'), amount: t('common.amount') },
        });
        if (!ok) { toast.error('Please allow pop-ups to export the PDF', { id }); return; }
      }
      toast.success(t('tx.exported'), { id });
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'), { id });
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{t('tx.title')}</h2>
          <p className="text-slate-400 text-sm mt-0.5">{t('tx.total', { n: pagination.total })}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => handleExport('csv')} className="btn-secondary flex items-center gap-1.5 text-sm !px-3.5 !py-2.5" title="CSV">
            <Download size={15} /><span className="hidden sm:inline">{t('tx.exportCsv')}</span>
          </button>
          <button onClick={() => handleExport('pdf')} className="btn-secondary flex items-center gap-1.5 text-sm !px-3.5 !py-2.5" title="PDF">
            <FileText size={15} /><span className="hidden sm:inline">{t('tx.exportPdf')}</span>
          </button>
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} />
            <span className="hidden sm:inline">{t('tx.add')}</span>
            <span className="sm:hidden">{t('common.add')}</span>
          </button>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={t('tx.searchPlaceholder')}
              value={searchInput}
              onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
              className="input ps-10"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
              showFilters || activeFilterCount > 0
                ? 'border-brand-400 bg-brand-50 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <Filter size={15} />
            {t('tx.filters')}
            {activeFilterCount > 0 && (
              <span className="bg-brand-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="label text-xs">{t('common.type')}</label>
              <select
                value={filters.type}
                onChange={(e) => { updateFilters({ type: e.target.value }); setPage(1); }}
                className="input text-sm"
              >
                <option value="">{t('tx.allTypes')}</option>
                <option value="income">{t('common.income')}</option>
                <option value="expense">{t('common.expense')}</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">{t('common.category')}</label>
              <select
                value={filters.category}
                onChange={(e) => { updateFilters({ category: e.target.value }); setPage(1); }}
                className="input text-sm"
              >
                <option value="">{t('tx.allCategories')}</option>
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>{tc(cat)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label text-xs">{t('tx.from')}</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => { updateFilters({ startDate: e.target.value }); setPage(1); }}
                className="input text-sm"
              />
            </div>
            <div>
              <label className="label text-xs">{t('tx.to')}</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => { updateFilters({ endDate: e.target.value }); setPage(1); }}
                className="input text-sm"
              />
            </div>
            {activeFilterCount > 0 && (
              <div className="col-span-2 sm:col-span-4 flex justify-end">
                <button
                  onClick={() => { clearFilters(); setPage(1); }}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                >
                  <X size={12} /> {t('tx.clear')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Transactions table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-0">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3.5 border-b border-brand-50 dark:border-white/5 last:border-0">
                <div className="w-9 h-9 rounded-xl bg-brand-100/60 dark:bg-slate-800 animate-pulse flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-brand-100/60 dark:bg-slate-800 rounded animate-pulse w-32" />
                  <div className="h-3 bg-brand-100/60 dark:bg-slate-800 rounded animate-pulse w-20" />
                </div>
                <div className="h-4 bg-brand-100/60 dark:bg-slate-800 rounded animate-pulse w-20" />
                <div className="h-6 bg-brand-100/60 dark:bg-slate-800 rounded-full animate-pulse w-16" />
                <div className="flex gap-1">
                  <div className="w-7 h-7 bg-brand-100/60 dark:bg-slate-800 rounded-lg animate-pulse" />
                  <div className="w-7 h-7 bg-brand-100/60 dark:bg-slate-800 rounded-lg animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🧾</div>
            <p className="text-slate-600 dark:text-slate-300 font-medium">{t('tx.empty')}</p>
            <p className="text-slate-400 text-sm mt-1">
              {activeFilterCount > 0 || searchInput
                ? t('tx.adjust')
                : t('tx.emptyHint')}
            </p>
            {activeFilterCount === 0 && !searchInput && (
              <button onClick={() => setModalOpen(true)} className="btn-primary mt-4 text-sm inline-flex items-center gap-2">
                <Plus size={15} /> {t('tx.add')}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    {[t('common.date'), t('common.category'), t('common.description'), t('common.amount'), t('common.type'), t('common.actions')].map(h => (
                      <th key={h} className="text-start px-4 py-3 text-xs font-bold text-brand-600 dark:text-brand-300 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr
                      key={tx._id}
                      className="border-b border-brand-50 dark:border-white/5 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      <td className="px-4 py-3.5 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: getCategoryColor(tx.category) }}
                          />
                          <span className="text-sm text-slate-800 dark:text-slate-200 font-medium">
                            {tc(tx.category)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400 max-w-[240px]">
                        <span>{tx.description || '—'}</span>
                        {(tx.tags?.length > 0 || tx.receipt) && (
                          <span className="flex flex-wrap items-center gap-1 mt-1">
                            {tx.tags?.map((tag) => (
                              <span key={tag} className="text-[10px] font-semibold bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200 px-1.5 py-0.5 rounded-full">#{tag}</span>
                            ))}
                            {tx.receipt && (
                              <button onClick={() => setReceiptView(tx.receipt)} className="text-slate-400 hover:text-brand-600" title={t('tx.receipt')}><Paperclip size={12} /></button>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`font-amount text-sm font-semibold ${
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-500 dark:text-red-400'
                        }`}>
                          {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={tx.type === 'income' ? 'badge-income' : 'badge-expense'}>
                          {tx.type === 'income'
                            ? <ArrowUpRight size={11} />
                            : <ArrowDownRight size={11} />}
                          {t(`common.${tx.type}`)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEdit(tx)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
                            title={t('common.edit')}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(tx)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-all"
                            title={t('common.delete')}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-slate-50 dark:divide-slate-800">
              {transactions.map((tx) => (
                <div key={tx._id} className="flex items-center gap-3 p-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: getCategoryColor(tx.category) + '20', color: getCategoryColor(tx.category) }}
                  >
                    {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{tc(tx.category)}</p>
                    <p className="text-xs text-slate-400">{formatDate(tx.date)}</p>
                  </div>
                  <div className="text-end">
                    <p className={`font-amount text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                    </p>
                    <div className="flex gap-1 justify-end mt-1">
                      <button onClick={() => openEdit(tx)} className="p-1 text-slate-400 hover:text-blue-500">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => setDeleteTarget(tx)} className="p-1 text-slate-400 hover:text-red-500">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Page {pagination.currentPage} of {pagination.totalPages} · {pagination.total} transactions
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                    disabled={page === pagination.totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSubmit={editData ? handleEdit : handleAdd}
        editData={editData}
      />
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title={t('common.delete')}
        message={deleteTarget ? `${tc(deleteTarget.category)} — ${formatCurrency(deleteTarget.amount)}. ${t('common.confirmDelete')}` : ''}
      />

      {/* Receipt viewer */}
      {receiptView && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setReceiptView(null)}>
          <img src={receiptView} alt="receipt" className="max-h-[90vh] max-w-full rounded-2xl shadow-2xl" />
        </div>
      )}

      {/* Mobile FAB */}
      <button
        onClick={() => setModalOpen(true)}
        className="fixed bottom-6 end-6 lg:hidden w-14 h-14 bg-gradient-to-br from-brand-600 to-brand-800 text-white rounded-full shadow-glow flex items-center justify-center transition-all active:scale-95 z-10"
      >
        <Plus size={24} />
      </button>
    </div>
  );
};

export default Transactions;
