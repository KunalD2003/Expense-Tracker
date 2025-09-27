import React, { createContext, useContext, useReducer, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { expensesAPI, budgetAPI, analyticsAPI, Expense, BudgetPrediction, AnalyticsData } from '../services/api';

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

interface BudgetState {
  monthlyBudget: number;
  expenses: Expense[];
  loading: boolean;
  error: string | null;
}

interface BudgetContextType {
  state: BudgetState;
  prediction: BudgetPrediction | null;
  analytics: AnalyticsData | null;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  setMonthlyBudget: (budget: number) => Promise<void>;
  getTotalSpent: () => number;
  getRemainingBudget: () => number;
  getPrediction: () => string;
  getExpensesByCategory: () => Array<{ category: string; amount: number; color: string }>;
  refreshData: () => Promise<void>;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

type BudgetAction =
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'SET_BUDGET'; payload: number }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const budgetReducer = (state: BudgetState, action: BudgetAction): BudgetState => {
  switch (action.type) {
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload],
      };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id ? action.payload : expense
        ),
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
      };
    case 'SET_EXPENSES':
      return {
        ...state,
        expenses: action.payload,
      };
    case 'SET_BUDGET':
      return {
        ...state,
        monthlyBudget: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    default:
      return state;
  }
};

const initialState: BudgetState = {
  monthlyBudget: 50000,
  expenses: [],
  loading: false,
  error: null,
};

export const BudgetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(budgetReducer, initialState);
  const [prediction, setPrediction] = useState<BudgetPrediction | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Memoized refreshData function to prevent recreation on every render
  const refreshData = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Load budget, expenses, prediction, and analytics in parallel
      const [budgetResponse, expensesResponse, predictionResponse, analyticsResponse] = await Promise.all([
        budgetAPI.getBudget(),
        expensesAPI.getExpenses({ limit: 100 }),
        budgetAPI.getPrediction(),
        analyticsAPI.getAnalytics({ period: 'month' })
      ]);

      dispatch({ type: 'SET_BUDGET', payload: budgetResponse.data.data.monthlyBudget });
      dispatch({ type: 'SET_EXPENSES', payload: expensesResponse.data.data.expenses });
      setPrediction(predictionResponse.data.data.prediction);
      setAnalytics(analyticsResponse.data.data);
    } catch (error: any) {
      console.error('Failed to load data:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to load data' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Load initial data
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const response = await expensesAPI.createExpense(expense);
      dispatch({ type: 'ADD_EXPENSE', payload: response.data.data.expense });
      
      // Refresh prediction and analytics after adding expense
      const [predictionResponse, analyticsResponse] = await Promise.all([
        budgetAPI.getPrediction(),
        analyticsAPI.getAnalytics({ period: 'month' })
      ]);
      setPrediction(predictionResponse.data.data.prediction);
      setAnalytics(analyticsResponse.data.data);
    } catch (error: any) {
      console.error('Failed to add expense:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to add expense' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateExpense = async (id: string, expense: Partial<Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const response = await expensesAPI.updateExpense(id, expense);
      dispatch({ type: 'UPDATE_EXPENSE', payload: response.data.data.expense });
      
      // Refresh prediction and analytics after updating expense
      const [predictionResponse, analyticsResponse] = await Promise.all([
        budgetAPI.getPrediction(),
        analyticsAPI.getAnalytics({ period: 'month' })
      ]);
      setPrediction(predictionResponse.data.data.prediction);
      setAnalytics(analyticsResponse.data.data);
    } catch (error: any) {
      console.error('Failed to update expense:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to update expense' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      await expensesAPI.deleteExpense(id);
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
      
      // Refresh prediction and analytics after deleting expense
      const [predictionResponse, analyticsResponse] = await Promise.all([
        budgetAPI.getPrediction(),
        analyticsAPI.getAnalytics({ period: 'month' })
      ]);
      setPrediction(predictionResponse.data.data.prediction);
      setAnalytics(analyticsResponse.data.data);
    } catch (error: any) {
      console.error('Failed to delete expense:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to delete expense' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const setMonthlyBudget = async (budget: number) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      await budgetAPI.updateBudget({ monthlyBudget: budget });
      dispatch({ type: 'SET_BUDGET', payload: budget });
      
      // Refresh prediction after updating budget
      const predictionResponse = await budgetAPI.getPrediction();
      setPrediction(predictionResponse.data.data.prediction);
    } catch (error: any) {
      console.error('Failed to update budget:', error);
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.message || 'Failed to update budget' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const getTotalSpent = useCallback(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return state.expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
      })
      .reduce((total, expense) => total + expense.amount, 0);
  }, [state.expenses]);

  const getRemainingBudget = useCallback(() => {
    return state.monthlyBudget - getTotalSpent();
  }, [state.monthlyBudget, getTotalSpent]);

  const getPrediction = useCallback(() => {
    if (prediction) {
      return prediction.message;
    }
    
    // Fallback calculation if prediction is not available
    const currentDate = new Date();
    const dayOfMonth = currentDate.getDate();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const totalSpent = getTotalSpent();
    
    if (totalSpent === 0) {
      return "No expenses recorded yet this month.";
    }
    
    const dailyAverage = totalSpent / dayOfMonth;
    const projectedTotal = dailyAverage * daysInMonth;
    const difference = projectedTotal - state.monthlyBudget;
    
    if (difference > 0) {
      const overspendDate = Math.ceil(state.monthlyBudget / dailyAverage);
      return `At this rate, you'll overspend by the ${overspendDate}th of the month`;
    } else {
      const savings = Math.abs(difference);
      return `You are on track to save ₹${savings.toLocaleString()} this month`;
    }
  }, [prediction, state.monthlyBudget, getTotalSpent]);

  const getExpensesByCategory = useCallback(() => {
    const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Others'];
    const colors = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6'];
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const currentMonthExpenses = state.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    
    return categories.map((category, index) => ({
      category,
      amount: currentMonthExpenses
        .filter(expense => expense.category === category)
        .reduce((total, expense) => total + expense.amount, 0),
      color: colors[index],
    })).filter(item => item.amount > 0);
  }, [state.expenses]);

  return (
    <BudgetContext.Provider
      value={{
        state,
        prediction,
        analytics,
        addExpense,
        updateExpense,
        deleteExpense,
        setMonthlyBudget,
        getTotalSpent,
        getRemainingBudget,
        getPrediction,
        getExpensesByCategory,
        refreshData,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (context === undefined) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};