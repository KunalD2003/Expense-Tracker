# Balance Tracker Backend API

A comprehensive Node.js + Express + MongoDB backend for the Balance Tracker Budget Management System. This API provides authentication, expense management, budget tracking, and predictive analytics.

## 🚀 Features

- **JWT Authentication** - Secure user authentication with refresh tokens
- **Expense Management** - Full CRUD operations for expenses
- **Budget Tracking** - Monthly budget management and monitoring
- **Predictive Analytics** - AI-powered spending predictions and insights
- **Category Analysis** - Detailed spending breakdown by categories
- **Trend Analysis** - Daily, weekly, and monthly spending trends
- **Data Validation** - Comprehensive input validation using Joi
- **Error Handling** - Centralized error handling and logging
- **Security** - Helmet, CORS, and input sanitization

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/balance-tracker
   JWT_SECRET=your-super-secret-jwt-key
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "monthlyBudget": 50000
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Expense Endpoints

#### Get All Expenses
```http
GET /api/expenses?month=2025-01&category=Food&limit=20&page=1
Authorization: Bearer <token>
```

#### Create Expense
```http
POST /api/expenses
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 2500,
  "category": "Food",
  "date": "2025-01-15",
  "notes": "Groceries and dining",
  "paymentMethod": "card"
}
```

#### Update Expense
```http
PUT /api/expenses/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 3000,
  "notes": "Updated notes"
}
```

#### Delete Expense
```http
DELETE /api/expenses/:id
Authorization: Bearer <token>
```

### Budget Endpoints

#### Get Budget
```http
GET /api/budget
Authorization: Bearer <token>
```

#### Update Budget
```http
PUT /api/budget
Authorization: Bearer <token>
Content-Type: application/json

{
  "monthlyBudget": 60000,
  "currency": "INR"
}
```

#### Get Budget Prediction
```http
GET /api/budget/prediction?month=2025-01&year=2025
Authorization: Bearer <token>
```

### Analytics Endpoints

#### Get Analytics Summary
```http
GET /api/analytics?period=month&startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

#### Get Category Analysis
```http
GET /api/analytics/categories?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

#### Get Daily Trend
```http
GET /api/analytics/daily-trend?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/balance-tracker |
| `JWT_SECRET` | JWT secret key | Required |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `CORS_ORIGIN` | CORS allowed origin | http://localhost:5173 |

### Database Models

#### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  monthlyBudget: Number,
  currency: String,
  preferences: Object,
  createdAt: Date,
  updatedAt: Date
}
```

#### Expense Model
```javascript
{
  user: ObjectId,
  amount: Number,
  category: String (enum),
  date: Date,
  notes: String,
  tags: [String],
  paymentMethod: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📊 Prediction Logic

The prediction service calculates spending patterns and provides insights:

1. **Daily Average Calculation**: Total spent / Days elapsed
2. **Projected Total**: Daily average × Days in month
3. **Overspend Detection**: When projected total > monthly budget
4. **Savings Calculation**: Monthly budget - projected total
5. **Health Score**: Based on budget utilization and spending patterns

## 🔒 Security Features

- **JWT Authentication** with refresh tokens
- **Password Hashing** using bcrypt
- **Input Validation** using Joi schemas
- **CORS Protection** for cross-origin requests
- **Helmet** for security headers
- **Data Sanitization** to prevent injection attacks

## 🚀 Deployment

### Using PM2
```bash
npm install -g pm2
pm2 start src/server.js --name balance-tracker-api
pm2 save
pm2 startup
```

### Using Docker
```bash
# Build image
docker build -t balance-tracker-api .

# Run container
docker run -d -p 5000:5000 --name balance-tracker-api balance-tracker-api
```

### Environment Setup for Production
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper `CORS_ORIGIN`
4. Set up MongoDB Atlas or production MongoDB
5. Configure reverse proxy (nginx)
6. Set up SSL certificates

## 📈 Monitoring

- Health check endpoint: `GET /health`
- Request logging with Morgan
- Error tracking and logging
- Database connection monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the error logs

## 🔄 API Versioning

Current API version: v1
Base URL: `/api`

All endpoints are prefixed with `/api` and follow RESTful conventions.
