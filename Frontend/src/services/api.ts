import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect to login if we're not already on auth pages
      // and if we have a token (meaning user was authenticated but token is invalid)
      const currentPath = window.location.pathname;
      const isAuthPage = currentPath === '/login' || currentPath === '/register';
      const hasToken = localStorage.getItem('token');
      
      if (!isAuthPage && hasToken) {
        // User was authenticated but token is invalid - redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      // For auth pages or when no token exists, just let the error propagate
      // so the login/register forms can handle it properly
    }
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  monthlyBudget: number;
  currency: string;
  preferences?: {
    theme: string;
    notifications: {
      email: boolean;
      budgetAlerts: boolean;
      weeklyReports: boolean;
    };
  };
}

export interface Expense {
  id: string;
  amount: number;
  category: 'Food' | 'Travel' | 'Shopping' | 'Bills' | 'Others';
  date: string;
  notes?: string;
  tags?: string[];
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetPrediction {
  message: string;
  totalSpent: number;
  dailyAverage: number;
  projectedTotal: number;
  remainingBudget: number;
  isOverspending: boolean;
  overspendAmount: number;
  overspendDate: string | null;
  savingsAmount: number;
  daysRemaining: number;
  daysElapsed: number;
  daysInMonth: number;
}

export interface BudgetHealth {
  healthScore: number;
  status: string;
  utilizationPercent: number;
  totalSpent: number;
  expectedSpent: number;
  remainingBudget: number;
  daysElapsed: number;
  daysInMonth: number;
}

export interface CategoryAnalysis {
  category: string;
  amount: number;
  count: number;
  averageAmount: number;
  color: string;
  percentage: number;
}

export interface DailyTrend {
  date: string;
  amount: number;
  count: number;
}

export interface AnalyticsData {
  period: string;
  dateRange: {
    start: string;
    end: string;
  };
  categoryAnalysis: CategoryAnalysis[];
  dailyTrend: DailyTrend[];
  spendingPatterns: {
    patterns: Array<{
      type: string;
      label: string;
      value: string;
      amount: number;
    }>;
    insights: string[];
    totalExpenses: number;
    totalSpent: number;
    averageTransaction: number;
  };
  summary: {
    totalSpent: number;
    totalTransactions: number;
    averageTransaction: number;
  };
}

// Auth API
export const authAPI = {
  register: (userData: {
    name: string;
    email: string;
    password: string;
    monthlyBudget?: number;
  }): Promise<AxiosResponse<{ success: boolean; data: { user: User; token: string } }>> =>
    api.post('/auth/register', userData),

  login: (credentials: {
    email: string;
    password: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { user: User; token: string } }>> =>
    api.post('/auth/login', credentials),

  getMe: (): Promise<AxiosResponse<{ success: boolean; data: { user: User } }>> =>
    api.get('/auth/me'),

  logout: (): Promise<AxiosResponse<{ success: boolean; message: string }>> =>
    api.post('/auth/logout'),

  refreshToken: (): Promise<AxiosResponse<{ success: boolean; data: { token: string } }>> =>
    api.post('/auth/refresh'),
};

// Expenses API
export const expensesAPI = {
  getExpenses: (params?: {
    month?: string;
    year?: number;
    category?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    page?: number;
  }): Promise<AxiosResponse<{ success: boolean; data: { expenses: Expense[]; pagination: any } }>> =>
    api.get('/expenses', { params }),

  getExpense: (id: string): Promise<AxiosResponse<{ success: boolean; data: { expense: Expense } }>> =>
    api.get(`/expenses/${id}`),

  createExpense: (expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<AxiosResponse<{ success: boolean; data: { expense: Expense } }>> =>
    api.post('/expenses', expenseData),

  updateExpense: (id: string, expenseData: Partial<Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>>): Promise<AxiosResponse<{ success: boolean; data: { expense: Expense } }>> =>
    api.put(`/expenses/${id}`, expenseData),

  deleteExpense: (id: string): Promise<AxiosResponse<{ success: boolean; message: string }>> =>
    api.delete(`/expenses/${id}`),

  getStats: (params?: {
    month?: string;
    year?: number;
  }): Promise<AxiosResponse<{ success: boolean; data: any }>> =>
    api.get('/expenses/stats', { params }),
};

// Budget API
export const budgetAPI = {
  getBudget: (): Promise<AxiosResponse<{ success: boolean; data: { monthlyBudget: number; currency: string; preferences: any } }>> =>
    api.get('/budget'),

  updateBudget: (budgetData: {
    monthlyBudget: number;
    currency?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { monthlyBudget: number; currency: string } }>> =>
    api.put('/budget', budgetData),

  getPrediction: (params?: {
    month?: string;
    year?: number;
  }): Promise<AxiosResponse<{ success: boolean; data: { prediction: BudgetPrediction; budget: any; period: any } }>> =>
    api.get('/budget/prediction', { params }),

  getHealth: (): Promise<AxiosResponse<{ success: boolean; data: { health: BudgetHealth; budget: any } }>> =>
    api.get('/budget/health'),

  getTrends: (params?: {
    period?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { trends: any; period: string } }>> =>
    api.get('/budget/trends', { params }),

  getSummary: (): Promise<AxiosResponse<{ success: boolean; data: any }>> =>
    api.get('/budget/summary'),
};

// Analytics API
export const analyticsAPI = {
  getAnalytics: (params?: {
    period?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: AnalyticsData }>> =>
    api.get('/analytics', { params }),

  getCategories: (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { categories: CategoryAnalysis[]; totalSpent: number; period: any } }>> =>
    api.get('/analytics/categories', { params }),

  getDailyTrend: (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { dailyTrend: DailyTrend[]; period: any } }>> =>
    api.get('/analytics/daily-trend', { params }),

  getMonthlyComparison: (params?: {
    months?: number;
  }): Promise<AxiosResponse<{ success: boolean; data: { monthlyComparison: any[]; period: string } }>> =>
    api.get('/analytics/monthly-comparison', { params }),

  getPatterns: (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { patterns: any; period: any } }>> =>
    api.get('/analytics/patterns', { params }),

  getInsights: (params?: {
    period?: string;
  }): Promise<AxiosResponse<{ success: boolean; data: { insights: string[]; recommendations: string[]; summary: any; period: string } }>> =>
    api.get('/analytics/insights', { params }),
};

export default api;

