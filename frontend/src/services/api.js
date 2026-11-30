import axios from 'axios';

// Base API instance — all requests go through this
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// REQUEST INTERCEPTOR: Attach JWT token to every request automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR: Handle 401 (expired/invalid token) globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ───────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: () => api.post('/auth/resend-verification'),
};

// ─── TRANSACTIONS ────────────────────────────────────────
export const transactionsAPI = {
  getAll: (params = {}) => api.get('/transactions', { params }),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  export: (params = {}) => api.get('/transactions/export', { params }),
};

const crud = (base) => ({
  getAll: (params = {}) => api.get(base, { params }),
  create: (data) => api.post(base, data),
  update: (id, data) => api.put(`${base}/${id}`, data),
  delete: (id) => api.delete(`${base}/${id}`),
});

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  delete: (id) => api.delete(`/categories/${id}`),
};
export const budgetsAPI = { getAll: (params) => api.get('/budgets', { params }), save: (data) => api.post('/budgets', data), delete: (id) => api.delete(`/budgets/${id}`) };
export const recurringAPI = crud('/recurring');
export const goalsAPI = { ...crud('/goals'), contribute: (id, amount) => api.post(`/goals/${id}/contribute`, { amount }) };
export const accountsAPI = {
  ...crud('/accounts'),
  transfer: (data) => api.post('/accounts/transfer', data),
  getTransfers: () => api.get('/accounts/transfers'),
};
export const ratesAPI = {
  convert: (from, to, amount) => api.get('/rates/convert', { params: { from, to, amount } }),
};

// ─── ANALYTICS ──────────────────────────────────────────
export const analyticsAPI = {
  getSummary: (params = {}) => api.get('/analytics/summary', { params }),
  getMonthlyData: () => api.get('/analytics/monthly'),
  getCategoryBreakdown: (params = {}) => api.get('/analytics/categories', { params }),
};

export default api;
