# Frontend-Backend Integration Guide

This document outlines the complete integration between the React frontend and Node.js backend for the Balance Tracker application.

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
cd Backend
npm install
cp env.example .env
# Edit .env with your configuration
npm run dev
```

The backend will be available at `http://localhost:5000`

### 2. Start the Frontend Development Server

```bash
cd Frontend
npm install
# Create .env file with VITE_API_BASE_URL=http://localhost:5000/api
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 📁 Integration Architecture

### API Service Layer (`Frontend/src/services/api.ts`)

- **Centralized API calls** using Axios
- **Automatic token management** with request/response interceptors
- **Type-safe interfaces** for all API responses
- **Error handling** with automatic logout on 401 errors

### Authentication Context (`Frontend/src/context/AuthContext.tsx`)

- **JWT token management** with localStorage
- **User state management** across the application
- **Login/Register/Logout** functionality
- **Automatic token refresh** handling

### Budget Context (`Frontend/src/context/BudgetContext.tsx`)

- **API-integrated state management** for expenses and budget
- **Real-time data synchronization** with backend
- **Optimistic updates** for better UX
- **Error handling** and loading states

## 🔧 Key Features Implemented

### 1. Authentication Flow
- ✅ User registration with validation
- ✅ User login with JWT tokens
- ✅ Protected routes with automatic redirects
- ✅ User profile management
- ✅ Secure logout with token cleanup

### 2. Expense Management
- ✅ Create, read, update, delete expenses
- ✅ Real-time expense tracking
- ✅ Category-wise expense organization
- ✅ Date-based filtering and sorting

### 3. Budget Management
- ✅ Monthly budget setting and updates
- ✅ Real-time budget calculations
- ✅ AI-powered spending predictions
- ✅ Budget health monitoring

### 4. Analytics & Insights
- ✅ Category-wise spending analysis
- ✅ Daily spending trends
- ✅ Monthly comparisons
- ✅ Spending patterns and insights
- ✅ Interactive charts and visualizations

### 5. User Experience
- ✅ Loading states for all API calls
- ✅ Error handling with user-friendly messages
- ✅ Responsive design for all screen sizes
- ✅ Toast notifications for user feedback

## 📊 API Endpoints Used

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Expenses
- `GET /api/expenses` - Get all expenses (with filtering)
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/stats` - Get expense statistics

### Budget
- `GET /api/budget` - Get budget settings
- `PUT /api/budget` - Update budget
- `GET /api/budget/prediction` - Get spending prediction
- `GET /api/budget/health` - Get budget health
- `GET /api/budget/trends` - Get spending trends

### Analytics
- `GET /api/analytics` - Get comprehensive analytics
- `GET /api/analytics/categories` - Category-wise analysis
- `GET /api/analytics/daily-trend` - Daily spending trend
- `GET /api/analytics/patterns` - Spending patterns

## 🛠️ Configuration

### Frontend Environment Variables

Create `Frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Balance Tracker
```

### Backend Environment Variables

Create `Backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/balance-tracker
JWT_SECRET=your-super-secret-jwt-key
CORS_ORIGIN=http://localhost:5173
```

## 🧪 Testing the Integration

### 1. Manual Testing

1. **Start both servers** (backend and frontend)
2. **Open the application** in your browser
3. **Register a new account** or login
4. **Add some expenses** and verify they appear
5. **Check analytics** to see data visualization
6. **Test budget predictions** and health monitoring

### 2. Automated Testing

Use the built-in test function in the browser console:

```javascript
// Open browser console and run:
testBackendIntegration()
```

This will run a comprehensive test suite to verify all API endpoints.

## 🔒 Security Features

- **JWT Authentication** with secure token storage
- **CORS Protection** configured for frontend origin
- **Input Validation** on both frontend and backend
- **Rate Limiting** to prevent abuse
- **Secure Password Hashing** with bcrypt
- **XSS Protection** with proper data sanitization

## 📱 Responsive Design

The application is fully responsive and works on:
- ✅ Desktop computers
- ✅ Tablets
- ✅ Mobile phones
- ✅ All modern browsers

## 🚨 Error Handling

### Frontend Error Handling
- **API Error Interceptors** for automatic error handling
- **User-friendly Error Messages** with toast notifications
- **Loading States** for better user experience
- **Fallback Data** when API calls fail

### Backend Error Handling
- **Comprehensive Error Middleware** with proper HTTP status codes
- **Validation Errors** with detailed field-specific messages
- **Database Error Handling** with graceful fallbacks
- **Logging** for debugging and monitoring

## 🔄 Data Flow

1. **User Action** → Frontend Component
2. **API Call** → Service Layer
3. **HTTP Request** → Backend API
4. **Database Operation** → MongoDB
5. **Response** → Frontend State Update
6. **UI Update** → User Interface

## 📈 Performance Optimizations

- **Parallel API Calls** for faster data loading
- **Optimistic Updates** for immediate UI feedback
- **Caching** of user data and preferences
- **Lazy Loading** of components and routes
- **Compression** of API responses

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check `CORS_ORIGIN` in backend `.env`
   - Ensure frontend URL matches exactly

2. **Authentication Issues**
   - Verify JWT_SECRET is set in backend
   - Check token storage in browser localStorage

3. **Database Connection**
   - Ensure MongoDB is running
   - Check MONGODB_URI in backend `.env`

4. **API Endpoints Not Working**
   - Verify backend server is running on port 5000
   - Check API_BASE_URL in frontend `.env`

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in backend `.env`.

## 🎯 Next Steps

1. **Deploy to Production** with proper environment variables
2. **Add Unit Tests** for critical functionality
3. **Implement Real-time Updates** with WebSockets
4. **Add Push Notifications** for budget alerts
5. **Enhance Analytics** with more detailed insights

## 📞 Support

If you encounter any issues:

1. Check the browser console for errors
2. Verify backend logs for API errors
3. Ensure all environment variables are set correctly
4. Test API endpoints directly with tools like Postman

The integration is now complete and ready for production use! 🎉

