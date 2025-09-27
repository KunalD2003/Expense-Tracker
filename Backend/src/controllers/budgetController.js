import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import PredictionService from '../services/predictionService.js';

// @desc    Get user budget
// @route   GET /api/budget
// @access  Private
export const getBudget = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    data: {
      monthlyBudget: user.monthlyBudget,
      currency: user.currency,
      preferences: user.preferences
    }
  });
});

// @desc    Update user budget
// @route   PUT /api/budget
// @access  Private
export const updateBudget = asyncHandler(async (req, res) => {
  const { monthlyBudget, currency } = req.body;
  const userId = req.user._id;

  const updateData = {};
  if (monthlyBudget !== undefined) {
    updateData.monthlyBudget = monthlyBudget;
  }
  if (currency !== undefined) {
    updateData.currency = currency;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    updateData,
    { new: true, runValidators: true }
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    message: 'Budget updated successfully',
    data: {
      monthlyBudget: user.monthlyBudget,
      currency: user.currency
    }
  });
});

// @desc    Get budget prediction
// @route   GET /api/budget/prediction
// @access  Private
export const getBudgetPrediction = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const userId = req.user._id;
  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  let startDate, endDate;
  
  if (month && year) {
    startDate = new Date(year, month - 1, 1);
    endDate = new Date(year, month, 0, 23, 59, 59, 999);
  } else {
    // Current month
    startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    endDate = new Date();
  }

  const prediction = await PredictionService.calculatePrediction(
    userId,
    user.monthlyBudget,
    startDate,
    endDate
  );

  res.json({
    success: true,
    data: {
      prediction,
      budget: {
        monthlyBudget: user.monthlyBudget,
        currency: user.currency
      },
      period: {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      }
    }
  });
});

// @desc    Get budget health
// @route   GET /api/budget/health
// @access  Private
export const getBudgetHealth = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const healthData = await PredictionService.getBudgetHealth(userId, user.monthlyBudget);

  res.json({
    success: true,
    data: {
      health: healthData,
      budget: {
        monthlyBudget: user.monthlyBudget,
        currency: user.currency
      }
    }
  });
});

// @desc    Get spending trends
// @route   GET /api/budget/trends
// @access  Private
export const getSpendingTrends = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const userId = req.user._id;

  const trends = await PredictionService.getSpendingTrends(userId, period);

  res.json({
    success: true,
    data: {
      trends,
      period: period || 'month'
    }
  });
});

// @desc    Get budget summary
// @route   GET /api/budget/summary
// @access  Private
export const getBudgetSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Get current month prediction
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const currentDate = new Date();
  
  const prediction = await PredictionService.calculatePrediction(
    userId,
    user.monthlyBudget,
    startOfMonth,
    currentDate
  );

  // Get budget health
  const health = await PredictionService.getBudgetHealth(userId, user.monthlyBudget);

  // Get spending trends
  const trends = await PredictionService.getSpendingTrends(userId, 'month');

  res.json({
    success: true,
    data: {
      budget: {
        monthlyBudget: user.monthlyBudget,
        currency: user.currency
      },
      prediction,
      health,
      trends,
      period: {
        start: startOfMonth.toISOString().split('T')[0],
        end: currentDate.toISOString().split('T')[0]
      }
    }
  });
});
