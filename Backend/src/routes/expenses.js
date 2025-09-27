import express from 'express';
import {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseStats
} from '../controllers/expenseController.js';
import { validate, validateQuery } from '../middleware/validation.js';
import { validationSchemas } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(authenticate);

// @route   GET /api/expenses
// @desc    Get all expenses for a user
// @access  Private
router.get('/', validateQuery(validationSchemas.expenseQuery), getExpenses);

// @route   GET /api/expenses/stats
// @desc    Get expense statistics
// @access  Private
router.get('/stats', validateQuery(validationSchemas.expenseQuery), getExpenseStats);

// @route   GET /api/expenses/:id
// @desc    Get single expense
// @access  Private
router.get('/:id', getExpense);

// @route   POST /api/expenses
// @desc    Create new expense
// @access  Private
router.post('/', validate(validationSchemas.createExpense), createExpense);

// @route   PUT /api/expenses/:id
// @desc    Update expense
// @access  Private
router.put('/:id', validate(validationSchemas.updateExpense), updateExpense);

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
// @access  Private
router.delete('/:id', deleteExpense);

export default router;
