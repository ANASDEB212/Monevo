import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { ar, fr, enUS } from 'date-fns/locale';
import { getCurrency } from './currencies';

// Format currency
// Active currency is set from the logged-in user's profile (see AuthContext)
let activeCurrency = 'USD';
export const setActiveCurrency = (code) => { activeCurrency = code || 'USD'; };

export const getCurrencySymbol = () => getCurrency(activeCurrency).symbol;

export const formatCurrency = (amount, currency = activeCurrency) => {
  const { symbol, decimals } = getCurrency(currency);
  const value = Number(amount || 0);
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));
  const sign = value < 0 ? '-' : '';
  // Latin symbols go before the number, Arabic ones after it
  return /[؀-ۿ]/.test(symbol) ? `${sign}${num} ${symbol}` : `${sign}${symbol}${num}`;
};

// Format short currency (no cents for large numbers)
export const formatCurrencyShort = (amount) => {
  if (Math.abs(amount) >= 1000) {
    const { symbol } = getCurrency(activeCurrency);
    const short = (amount / 1000).toFixed(1) + 'k';
    return /[؀-ۿ]/.test(symbol) ? `${short} ${symbol}` : symbol + short;
  }
  return formatCurrency(amount);
};

// Active UI language (set from LanguageContext) so dates follow it
const LOCALES = { en: enUS, fr, ar };
let activeLocale = 'en';
export const setActiveLocale = (code) => { activeLocale = code || 'en'; };

// Format date for display
export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy', { locale: LOCALES[activeLocale] || enUS });
};

// Format date for input[type="date"]
export const toInputDate = (date) => {
  if (!date) return format(new Date(), 'yyyy-MM-dd');
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
};

// Category colors for charts and badges
export const CATEGORY_COLORS = {
  'Food & Health': '#f97316',
  'Food': '#f97316',
  'Health': '#fb923c',
  'Entertainment': '#a855f7',
  'Shopping': '#3b82f6',
  'Investment': '#22c55e',
  'Transport': '#06b6d4',
  'Utilities': '#64748b',
  'Salary': '#10b981',
  'Freelance': '#6366f1',
  'Business': '#0ea5e9',
  'Other': '#94a3b8',
};

// User-defined categories (set from AuthContext): [{ name, type, color }]
let customCategories = [];
export const setCustomCategories = (list) => { customCategories = Array.isArray(list) ? list : []; };

export const getCategoryColor = (category) => {
  const custom = customCategories.find((c) => c.name === category);
  return custom?.color || CATEGORY_COLORS[category] || '#94a3b8';
};

// Expense categories
export const EXPENSE_CATEGORIES = [
  'Food & Health',
  'Entertainment',
  'Shopping',
  'Investment',
  'Transport',
  'Utilities',
  'Subscription',
  'Education',
  'Travel',
  'Other',
];

// Income categories
export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Rental',
  'Gift',
  'Other',
];

const withCustom = (base, type) => [
  ...new Set([...base, ...customCategories.filter((c) => c.type === type).map((c) => c.name)]),
];
export const getExpenseCategories = () => withCustom(EXPENSE_CATEGORIES, 'expense');
export const getIncomeCategories = () => withCustom(INCOME_CATEGORIES, 'income');

// Get greeting based on time of day
export const getGreeting = (t) => {
  const hour = new Date().getHours();
  const key = hour < 12 ? 'dash.morning' : hour < 17 ? 'dash.afternoon' : 'dash.evening';
  return t ? t(key) : { 'dash.morning': 'Good morning', 'dash.afternoon': 'Good afternoon', 'dash.evening': 'Good evening' }[key];
};

// Get initials from name
export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Current month/year
export const getCurrentMonthYear = () => {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
};
