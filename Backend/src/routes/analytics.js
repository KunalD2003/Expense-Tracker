import express from 'express';
import {
  getAnalytics,
  getCategoryAnalysis,
  getDailyTrend,
  getMonthlyComparison,
  getSpendingPatterns,
  getInsights
} from '../controllers/analyticsController.js';
import { validateQuery } from '../middleware/validation.js';
import { validationSchemas } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(authenticate);

// @route   GET /api/analytics
// @desc    Get analytics summary
// @access  Private
router.get('/', validateQuery(validationSchemas.analyticsQuery), getAnalytics);

// @route   GET /api/analytics/categories
// @desc    Get category analysis
// @access  Private
router.get('/categories', validateQuery(validationSchemas.analyticsQuery), getCategoryAnalysis);

// @route   GET /api/analytics/daily-trend
// @desc    Get daily trend
// @access  Private
router.get('/daily-trend', validateQuery(validationSchemas.analyticsQuery), getDailyTrend);

// @route   GET /api/analytics/monthly-comparison
// @desc    Get monthly comparison
// @access  Private
router.get('/monthly-comparison', validateQuery(validationSchemas.analyticsQuery), getMonthlyComparison);

// @route   GET /api/analytics/patterns
// @desc    Get spending patterns
// @access  Private
router.get('/patterns', validateQuery(validationSchemas.analyticsQuery), getSpendingPatterns);

// @route   GET /api/analytics/insights
// @desc    Get insights and recommendations
// @access  Private
router.get('/insights', validateQuery(validationSchemas.analyticsQuery), getInsights);

export default router;
