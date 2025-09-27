import express from 'express';
import {
  getBudget,
  updateBudget,
  getBudgetPrediction,
  getBudgetHealth,
  getSpendingTrends,
  getBudgetSummary
} from '../controllers/budgetController.js';
import { validate, validateQuery } from '../middleware/validation.js';
import { validationSchemas } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(authenticate);

// @route   GET /api/budget
// @desc    Get user budget
// @access  Private
router.get('/', getBudget);

// @route   PUT /api/budget
// @desc    Update user budget
// @access  Private
router.put('/', validate(validationSchemas.updateBudget), updateBudget);

// @route   GET /api/budget/prediction
// @desc    Get budget prediction
// @access  Private
router.get('/prediction', validateQuery(validationSchemas.analyticsQuery), getBudgetPrediction);

// @route   GET /api/budget/health
// @desc    Get budget health
// @access  Private
router.get('/health', getBudgetHealth);

// @route   GET /api/budget/trends
// @desc    Get spending trends
// @access  Private
router.get('/trends', validateQuery(validationSchemas.analyticsQuery), getSpendingTrends);

// @route   GET /api/budget/summary
// @desc    Get budget summary
// @access  Private
router.get('/summary', getBudgetSummary);

export default router;
