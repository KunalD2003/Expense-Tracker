import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import moment from 'moment';

// @desc    Get all expenses for a user
// @route   GET /api/expenses
// @access  Private
export const getExpenses = asyncHandler(async (req, res) => {
  const { month, year, category, startDate, endDate, limit, page } = req.query;
  const userId = req.user._id;

  // Build query
  let query = { user: userId };

  // Handle date filtering
  if (month && year) {
    const startOfMonth = moment(`${year}-${month}`, 'YYYY-MM').startOf('month').toDate();
    const endOfMonth = moment(`${year}-${month}`, 'YYYY-MM').endOf('month').toDate();
    query.date = { $gte: startOfMonth, $lte: endOfMonth };
  } else if (startDate && endDate) {
    query.date = { 
      $gte: new Date(startDate), 
      $lte: new Date(endDate) 
    };
  }

  // Handle category filtering
  if (category) {
    query.category = category;
  }

  // Calculate pagination
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 50;
  const skip = (pageNum - 1) * limitNum;

  // Get expenses with pagination
  const expenses = await Expense.find(query)
    .sort({ date: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  // Get total count for pagination
  const totalCount = await Expense.countDocuments(query);

  // Calculate pagination info
  const totalPages = Math.ceil(totalCount / limitNum);
  const hasNextPage = pageNum < totalPages;
  const hasPrevPage = pageNum > 1;

  res.json({
    success: true,
    data: {
      expenses,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        hasNextPage,
        hasPrevPage,
        limit: limitNum
      }
    }
  });
});

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
export const getExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!expense) {
    return res.status(404).json({
      success: false,
      message: 'Expense not found'
    });
  }

  res.json({
    success: true,
    data: { expense }
  });
});

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = asyncHandler(async (req, res) => {
  const expenseData = {
    ...req.body,
    user: req.user._id
  };

  const expense = await Expense.create(expenseData);

  res.status(201).json({
    success: true,
    message: 'Expense created successfully',
    data: { expense }
  });
});

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!expense) {
    return res.status(404).json({
      success: false,
      message: 'Expense not found'
    });
  }

  res.json({
    success: true,
    message: 'Expense updated successfully',
    data: { expense }
  });
});

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!expense) {
    return res.status(404).json({
      success: false,
      message: 'Expense not found'
    });
  }

  res.json({
    success: true,
    message: 'Expense deleted successfully'
  });
});

// @desc    Get expense statistics
// @route   GET /api/expenses/stats
// @access  Private
export const getExpenseStats = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const userId = req.user._id;

  let startDate, endDate;
  
  if (month && year) {
    startDate = moment(`${year}-${month}`, 'YYYY-MM').startOf('month').toDate();
    endDate = moment(`${year}-${month}`, 'YYYY-MM').endOf('month').toDate();
  } else {
    // Current month
    startDate = moment().startOf('month').toDate();
    endDate = moment().endOf('month').toDate();
  }

  // Get expenses for the period
  const expenses = await Expense.getByUserAndDateRange(userId, startDate, endDate);
  
  // Calculate statistics
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalExpenses = expenses.length;
  const averageExpense = totalExpenses > 0 ? totalSpent / totalExpenses : 0;
  
  // Get category breakdown
  const categoryBreakdown = {};
  expenses.forEach(expense => {
    categoryBreakdown[expense.category] = (categoryBreakdown[expense.category] || 0) + expense.amount;
  });

  // Get daily spending
  const dailySpending = {};
  expenses.forEach(expense => {
    const date = moment(expense.date).format('YYYY-MM-DD');
    dailySpending[date] = (dailySpending[date] || 0) + expense.amount;
  });

  // Get top expenses
  const topExpenses = expenses
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  res.json({
    success: true,
    data: {
      period: {
        start: moment(startDate).format('YYYY-MM-DD'),
        end: moment(endDate).format('YYYY-MM-DD')
      },
      summary: {
        totalSpent,
        totalExpenses,
        averageExpense: Math.round(averageExpense)
      },
      categoryBreakdown,
      dailySpending,
      topExpenses
    }
  });
});
