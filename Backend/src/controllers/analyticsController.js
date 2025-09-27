import { asyncHandler } from '../middleware/errorHandler.js';
import AnalyticsService from '../services/analyticsService.js';
import moment from 'moment';

// @desc    Get analytics summary
// @route   GET /api/analytics
// @access  Private
export const getAnalytics = asyncHandler(async (req, res) => {
  const { period, startDate, endDate } = req.query;
  const userId = req.user._id;

  let analyticsData;

  if (startDate && endDate) {
    // Custom date range
    const start = moment(startDate).startOf('day').toDate();
    const end = moment(endDate).endOf('day').toDate();
    
    const [categoryAnalysis, dailyTrend, spendingPatterns] = await Promise.all([
      AnalyticsService.getCategoryAnalysis(userId, start, end),
      AnalyticsService.getDailyTrend(userId, start, end),
      AnalyticsService.getSpendingPatterns(userId, start, end)
    ]);

    // Calculate total for percentage calculations
    const totalSpent = categoryAnalysis.reduce((sum, item) => sum + item.amount, 0);
    
    // Add percentages to category analysis
    categoryAnalysis.forEach(item => {
      item.percentage = totalSpent > 0 ? Math.round((item.amount / totalSpent) * 100) : 0;
    });

    analyticsData = {
      period: 'custom',
      dateRange: {
        start: moment(start).format('YYYY-MM-DD'),
        end: moment(end).format('YYYY-MM-DD')
      },
      categoryAnalysis,
      dailyTrend,
      spendingPatterns,
      summary: {
        totalSpent,
        totalTransactions: spendingPatterns.totalExpenses,
        averageTransaction: spendingPatterns.averageTransaction
      }
    };
  } else {
    // Predefined period
    analyticsData = await AnalyticsService.getAnalyticsSummary(userId, period);
  }

  res.json({
    success: true,
    data: analyticsData
  });
});

// @desc    Get category analysis
// @route   GET /api/analytics/categories
// @access  Private
export const getCategoryAnalysis = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const userId = req.user._id;

  let start, end;
  
  if (startDate && endDate) {
    start = moment(startDate).startOf('day').toDate();
    end = moment(endDate).endOf('day').toDate();
  } else {
    // Default to current month
    start = moment().startOf('month').toDate();
    end = moment().endOf('month').toDate();
  }

  const categoryAnalysis = await AnalyticsService.getCategoryAnalysis(userId, start, end);
  
  // Calculate total for percentage calculations
  const totalSpent = categoryAnalysis.reduce((sum, item) => sum + item.amount, 0);
  
  // Add percentages
  categoryAnalysis.forEach(item => {
    item.percentage = totalSpent > 0 ? Math.round((item.amount / totalSpent) * 100) : 0;
  });

  res.json({
    success: true,
    data: {
      categories: categoryAnalysis,
      totalSpent,
      period: {
        start: moment(start).format('YYYY-MM-DD'),
        end: moment(end).format('YYYY-MM-DD')
      }
    }
  });
});

// @desc    Get daily trend
// @route   GET /api/analytics/daily-trend
// @access  Private
export const getDailyTrend = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const userId = req.user._id;

  let start, end;
  
  if (startDate && endDate) {
    start = moment(startDate).startOf('day').toDate();
    end = moment(endDate).endOf('day').toDate();
  } else {
    // Default to last 30 days
    start = moment().subtract(30, 'days').startOf('day').toDate();
    end = moment().endOf('day').toDate();
  }

  const dailyTrend = await AnalyticsService.getDailyTrend(userId, start, end);

  res.json({
    success: true,
    data: {
      dailyTrend,
      period: {
        start: moment(start).format('YYYY-MM-DD'),
        end: moment(end).format('YYYY-MM-DD')
      }
    }
  });
});

// @desc    Get monthly comparison
// @route   GET /api/analytics/monthly-comparison
// @access  Private
export const getMonthlyComparison = asyncHandler(async (req, res) => {
  const { months } = req.query;
  const userId = req.user._id;
  const monthsCount = parseInt(months) || 6;

  const monthlyData = await AnalyticsService.getMonthlyComparison(userId, monthsCount);

  res.json({
    success: true,
    data: {
      monthlyComparison: monthlyData,
      period: `${monthsCount} months`
    }
  });
});

// @desc    Get spending patterns
// @route   GET /api/analytics/patterns
// @access  Private
export const getSpendingPatterns = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const userId = req.user._id;

  let start, end;
  
  if (startDate && endDate) {
    start = moment(startDate).startOf('day').toDate();
    end = moment(endDate).endOf('day').toDate();
  } else {
    // Default to last 3 months
    start = moment().subtract(3, 'months').startOf('day').toDate();
    end = moment().endOf('day').toDate();
  }

  const patterns = await AnalyticsService.getSpendingPatterns(userId, start, end);

  res.json({
    success: true,
    data: {
      patterns,
      period: {
        start: moment(start).format('YYYY-MM-DD'),
        end: moment(end).format('YYYY-MM-DD')
      }
    }
  });
});

// @desc    Get insights and recommendations
// @route   GET /api/analytics/insights
// @access  Private
export const getInsights = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const userId = req.user._id;

  // Get analytics data
  const analyticsData = await AnalyticsService.getAnalyticsSummary(userId, period);
  
  // Generate insights based on data
  const insights = [];
  const recommendations = [];

  const { summary, categoryAnalysis, spendingPatterns } = analyticsData;

  // Spending level insights
  if (summary.averageTransaction > 1000) {
    insights.push('You make high-value transactions on average');
    recommendations.push('Consider breaking down large purchases into smaller, manageable amounts');
  } else if (summary.averageTransaction < 200) {
    insights.push('You make small-value transactions frequently');
    recommendations.push('Consider consolidating small purchases to reduce transaction fees');
  }

  // Category insights
  if (categoryAnalysis.length > 0) {
    const topCategory = categoryAnalysis[0];
    const topCategoryPercentage = topCategory.percentage;
    
    if (topCategoryPercentage > 50) {
      insights.push(`${topCategory.category} accounts for ${topCategoryPercentage}% of your spending`);
      recommendations.push(`Consider reviewing your ${topCategory.category.toLowerCase()} expenses for potential savings`);
    }
  }

  // Frequency insights
  if (spendingPatterns.patterns) {
    const frequencyPattern = spendingPatterns.patterns.find(p => p.type === 'frequency');
    if (frequencyPattern) {
      const frequency = parseFloat(frequencyPattern.value);
      if (frequency > 80) {
        insights.push('You spend money almost every day');
        recommendations.push('Consider planning weekly budgets to better control daily spending');
      }
    }
  }

  // Spending trend insights
  if (spendingPatterns.insights) {
    insights.push(...spendingPatterns.insights);
  }

  // Add general recommendations
  if (summary.totalSpent > 0) {
    recommendations.push('Set up monthly budget alerts to track your spending');
    recommendations.push('Review your expenses weekly to identify unnecessary spending');
  }

  res.json({
    success: true,
    data: {
      insights,
      recommendations,
      summary: {
        totalSpent: summary.totalSpent,
        totalTransactions: summary.totalTransactions,
        averageTransaction: summary.averageTransaction
      },
      period: analyticsData.period
    }
  });
});
