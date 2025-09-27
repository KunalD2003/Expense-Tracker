# Balance Tracker API Documentation

## Overview

The Balance Tracker API is a comprehensive backend service for budget management and expense tracking. It provides secure authentication, expense management, budget tracking, and predictive analytics.

**Base URL:** `http://localhost:5000/api`  
**Version:** 1.0.0  
**Content-Type:** `application/json`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ]
}
```

## Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "monthlyBudget": 50000
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "monthlyBudget": 50000,
      "currency": "INR"
    },
    "token": "jwt_token"
  }
}
```

#### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "monthlyBudget": 50000,
      "currency": "INR"
    },
    "token": "jwt_token"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "monthlyBudget": 50000,
      "currency": "INR"
    }
  }
}
```

### Expenses

#### Get All Expenses
```http
GET /api/expenses?month=2025-01&category=Food&limit=20&page=1
Authorization: Bearer <token>
```

**Query Parameters:**
- `month` (optional): YYYY-MM format
- `year` (optional): Year
- `category` (optional): Food, Travel, Shopping, Bills, Others
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of results per page (default: 50)
- `page` (optional): Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "id": "expense_id",
        "amount": 2500,
        "category": "Food",
        "date": "2025-01-15T00:00:00.000Z",
        "notes": "Groceries and dining",
        "paymentMethod": "card",
        "createdAt": "2025-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalCount": 100,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 20
    }
  }
}
```

#### Create Expense
```http
POST /api/expenses
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 2500,
  "category": "Food",
  "date": "2025-01-15",
  "notes": "Groceries and dining",
  "paymentMethod": "card"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "expense": {
      "id": "expense_id",
      "amount": 2500,
      "category": "Food",
      "date": "2025-01-15T00:00:00.000Z",
      "notes": "Groceries and dining",
      "paymentMethod": "card",
      "createdAt": "2025-01-15T10:30:00.000Z"
    }
  }
}
```

#### Update Expense
```http
PUT /api/expenses/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 3000,
  "notes": "Updated notes"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Expense updated successfully",
  "data": {
    "expense": {
      "id": "expense_id",
      "amount": 3000,
      "category": "Food",
      "date": "2025-01-15T00:00:00.000Z",
      "notes": "Updated notes",
      "paymentMethod": "card"
    }
  }
}
```

#### Delete Expense
```http
DELETE /api/expenses/:id
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

#### Get Expense Statistics
```http
GET /api/expenses/stats?month=2025-01&year=2025
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2025-01-01",
      "end": "2025-01-31"
    },
    "summary": {
      "totalSpent": 25000,
      "totalExpenses": 45,
      "averageExpense": 556
    },
    "categoryBreakdown": {
      "Food": 12000,
      "Travel": 8000,
      "Shopping": 3000,
      "Bills": 2000
    },
    "dailySpending": {
      "2025-01-15": 2500,
      "2025-01-16": 1800
    },
    "topExpenses": [
      {
        "id": "expense_id",
        "amount": 5000,
        "category": "Travel",
        "date": "2025-01-10T00:00:00.000Z"
      }
    ]
  }
}
```

### Budget Management

#### Get Budget
```http
GET /api/budget
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "monthlyBudget": 50000,
    "currency": "INR",
    "preferences": {
      "theme": "system",
      "notifications": {
        "email": true,
        "budgetAlerts": true,
        "weeklyReports": true
      }
    }
  }
}
```

#### Update Budget
```http
PUT /api/budget
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "monthlyBudget": 60000,
  "currency": "INR"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Budget updated successfully",
  "data": {
    "monthlyBudget": 60000,
    "currency": "INR"
  }
}
```

#### Get Budget Prediction
```http
GET /api/budget/prediction?month=2025-01&year=2025
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "prediction": {
      "message": "At this rate, you'll overspend by ₹5,000 by day 25",
      "totalSpent": 20000,
      "dailyAverage": 1000,
      "projectedTotal": 31000,
      "remainingBudget": 30000,
      "isOverspending": false,
      "overspendAmount": 0,
      "overspendDate": null,
      "savingsAmount": 19000,
      "daysRemaining": 6,
      "daysElapsed": 20,
      "daysInMonth": 31
    },
    "budget": {
      "monthlyBudget": 50000,
      "currency": "INR"
    },
    "period": {
      "start": "2025-01-01",
      "end": "2025-01-21"
    }
  }
}
```

#### Get Budget Health
```http
GET /api/budget/health
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "health": {
      "healthScore": 85,
      "status": "good",
      "utilizationPercent": 75,
      "totalSpent": 37500,
      "expectedSpent": 50000,
      "remainingBudget": 12500,
      "daysElapsed": 15,
      "daysInMonth": 31
    },
    "budget": {
      "monthlyBudget": 50000,
      "currency": "INR"
    }
  }
}
```

### Analytics

#### Get Analytics Summary
```http
GET /api/analytics?period=month&startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

**Query Parameters:**
- `period` (optional): week, month, quarter, year
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "month",
    "dateRange": {
      "start": "2025-01-01",
      "end": "2025-01-31"
    },
    "categoryAnalysis": [
      {
        "category": "Food",
        "amount": 12000,
        "count": 25,
        "averageAmount": 480,
        "color": "#3b82f6",
        "percentage": 40
      }
    ],
    "dailyTrend": [
      {
        "date": "2025-01-15",
        "amount": 2500,
        "count": 3
      }
    ],
    "spendingPatterns": {
      "patterns": [
        {
          "type": "day_of_week",
          "label": "Highest spending day",
          "value": "Saturday",
          "amount": 5000
        }
      ],
      "insights": [
        "You spend most on Saturdays",
        "Food is your biggest expense category"
      ],
      "totalExpenses": 45,
      "totalSpent": 30000,
      "averageTransaction": 667
    },
    "summary": {
      "totalSpent": 30000,
      "totalTransactions": 45,
      "averageTransaction": 667
    }
  }
}
```

#### Get Category Analysis
```http
GET /api/analytics/categories?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "category": "Food",
        "amount": 12000,
        "count": 25,
        "averageAmount": 480,
        "color": "#3b82f6",
        "percentage": 40
      }
    ],
    "totalSpent": 30000,
    "period": {
      "start": "2025-01-01",
      "end": "2025-01-31"
    }
  }
}
```

#### Get Daily Trend
```http
GET /api/analytics/daily-trend?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "dailyTrend": [
      {
        "date": "2025-01-15",
        "amount": 2500,
        "count": 3
      },
      {
        "date": "2025-01-16",
        "amount": 1800,
        "count": 2
      }
    ],
    "period": {
      "start": "2025-01-01",
      "end": "2025-01-31"
    }
  }
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation Error |
| 401 | Unauthorized - Invalid Token |
| 403 | Forbidden - Access Denied |
| 404 | Not Found |
| 500 | Internal Server Error |

## Data Validation

All input data is validated using Joi schemas:

- **Required fields** are enforced
- **Data types** are validated
- **String lengths** are limited
- **Email format** is validated
- **Date ranges** are checked
- **Enum values** are enforced

## CORS Configuration

- **Allowed Origins:** Configured via `CORS_ORIGIN` environment variable
- **Methods:** GET, POST, PUT, DELETE, OPTIONS
- **Headers:** Content-Type, Authorization, X-Requested-With
- **Credentials:** Supported for authentication cookies

## Health Check

```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-01-21T10:30:00.000Z",
  "environment": "development"
}
```
