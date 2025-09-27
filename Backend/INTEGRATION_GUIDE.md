# Frontend Integration Guide

This guide will help you integrate the Balance Tracker Backend API with your React frontend.

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
cd Backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file with your configuration
# Make sure CORS_ORIGIN matches your frontend URL

# Start the server
npm run dev
```

The API will be available at `http://localhost:5000/api`

### 2. Frontend Integration

#### Install Axios (if not already installed)
```bash
cd Frontend
npm install axios
```

#### Create API Service

Create `Frontend/src/services/api.js`:

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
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
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Expenses API
export const expensesAPI = {
  getExpenses: (params) => api.get('/expenses', { params }),
  getExpense: (id) => api.get(`/expenses/${id}`),
  createExpense: (expenseData) => api.post('/expenses', expenseData),
  updateExpense: (id, expenseData) => api.put(`/expenses/${id}`, expenseData),
  deleteExpense: (id) => api.delete(`/expenses/${id}`),
  getStats: (params) => api.get('/expenses/stats', { params }),
};

// Budget API
export const budgetAPI = {
  getBudget: () => api.get('/budget'),
  updateBudget: (budgetData) => api.put('/budget', budgetData),
  getPrediction: (params) => api.get('/budget/prediction', { params }),
  getHealth: () => api.get('/budget/health'),
  getTrends: (params) => api.get('/budget/trends', { params }),
  getSummary: () => api.get('/budget/summary'),
};

// Analytics API
export const analyticsAPI = {
  getAnalytics: (params) => api.get('/analytics', { params }),
  getCategories: (params) => api.get('/analytics/categories', { params }),
  getDailyTrend: (params) => api.get('/analytics/daily-trend', { params }),
  getMonthlyComparison: (params) => api.get('/analytics/monthly-comparison', { params }),
  getPatterns: (params) => api.get('/analytics/patterns', { params }),
  getInsights: (params) => api.get('/analytics/insights', { params }),
};

export default api;
```

#### Update BudgetContext

Replace your existing `BudgetContext.tsx` with API integration:

```javascript
import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { authAPI, expensesAPI, budgetAPI, analyticsAPI } from '../services/api';

// ... existing interfaces ...

export const BudgetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(budgetReducer, initialState);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getMe()
        .then(response => {
          setUser(response.data.data.user);
        })
        .catch(() => {
          localStorage.removeItem('token');
        });
    }
  }, []);

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    setLoading(true);
    try {
      const response = await expensesAPI.createExpense(expense);
      dispatch({ type: 'ADD_EXPENSE', payload: response.data.data.expense });
    } catch (error) {
      console.error('Failed to add expense:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const setMonthlyBudget = async (budget: number) => {
    setLoading(true);
    try {
      await budgetAPI.updateBudget({ monthlyBudget: budget });
      dispatch({ type: 'SET_BUDGET', payload: budget });
    } catch (error) {
      console.error('Failed to update budget:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ... rest of your existing methods with API calls ...

  return (
    <BudgetContext.Provider
      value={{
        state,
        user,
        loading,
        addExpense,
        setMonthlyBudget,
        getTotalSpent,
        getRemainingBudget,
        getPrediction,
        getExpensesByCategory,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};
```

#### Authentication Integration

Create `Frontend/src/hooks/useAuth.js`:

```javascript
import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getMe()
        .then(response => {
          setUser(response.data.data.user);
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      const { user, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      const { user, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  return {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };
};
```

## 🔧 Configuration

### Environment Variables

Update your frontend `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Balance Tracker
```

### CORS Configuration

Make sure your backend `.env` file has the correct CORS origin:

```env
CORS_ORIGIN=http://localhost:5173
```

## 📊 Data Flow

### 1. Authentication Flow
1. User registers/logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. Token added to all API requests
5. Token validated on protected routes

### 2. Expense Management Flow
1. User creates expense
2. Frontend sends POST to `/api/expenses`
3. Backend validates and saves expense
4. Frontend updates local state
5. UI reflects changes immediately

### 3. Budget Prediction Flow
1. User views dashboard
2. Frontend requests prediction from `/api/budget/prediction`
3. Backend calculates spending patterns
4. Prediction data displayed to user

## 🚨 Error Handling

### API Error Response Format
```javascript
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "amount",
      "message": "Amount must be greater than 0"
    }
  ]
}
```

### Frontend Error Handling
```javascript
try {
  const response = await expensesAPI.createExpense(expenseData);
  // Handle success
} catch (error) {
  if (error.response?.status === 400) {
    // Handle validation errors
    const errors = error.response.data.errors;
    // Display errors to user
  } else if (error.response?.status === 401) {
    // Handle authentication errors
    // Redirect to login
  } else {
    // Handle other errors
    console.error('API Error:', error);
  }
}
```

## 🧪 Testing the Integration

### 1. Test Authentication
```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. Test Expense Creation
```bash
# Create expense (replace TOKEN with actual token)
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"amount":2500,"category":"Food","date":"2025-01-15","notes":"Test expense"}'
```

### 3. Test Budget Prediction
```bash
# Get prediction
curl -X GET http://localhost:5000/api/budget/prediction \
  -H "Authorization: Bearer TOKEN"
```

## 🔍 Debugging

### Enable API Logging
Add this to your frontend to see all API calls:

```javascript
// In your api.js file
api.interceptors.request.use(request => {
  console.log('API Request:', request);
  return request;
});

api.interceptors.response.use(response => {
  console.log('API Response:', response);
  return response;
});
```

### Common Issues

1. **CORS Errors**: Check CORS_ORIGIN in backend .env
2. **401 Unauthorized**: Check if token is being sent correctly
3. **Validation Errors**: Check request body format matches API spec
4. **Network Errors**: Ensure backend is running on correct port

## 📱 Mobile Integration

For mobile apps, replace localStorage with secure storage:

```javascript
// React Native example
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace localStorage.getItem with AsyncStorage.getItem
// Replace localStorage.setItem with AsyncStorage.setItem
```

## 🚀 Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure production MongoDB
4. Set up reverse proxy (nginx)
5. Enable HTTPS

### Frontend Deployment
1. Update API_BASE_URL to production URL
2. Build for production
3. Deploy to CDN or hosting service

## 📞 Support

If you encounter issues:
1. Check the API documentation
2. Verify environment variables
3. Check browser network tab for API calls
4. Review backend logs
5. Test API endpoints directly with curl/Postman
