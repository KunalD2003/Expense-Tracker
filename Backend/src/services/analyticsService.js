import moment from 'moment';
import Expense from '../models/Expense.js';

class AnalyticsService {
  /**
   * Get category-wise spending analysis
   * @param {string} userId - User ID
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Array} Category-wise spending data
   */
  static async getCategoryAnalysis(userId, startDate, endDate) {
    try {
      const categoryData = await Expense.getCategoryWiseExpenses(userId, startDate, endDate);
      
      // Add colors for frontend
      const colors = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6'];
      
      return categoryData.map((item, index) => ({
        category: item._id,
        amount: item.totalAmount,
        count: item.count,
        averageAmount: Math.round(item.averageAmount),
        color: colors[index % colors.length],
        percentage: 0 // Will be calculated after getting total
      }));
    } catch (error) {
      throw new Error(`Category analysis failed: ${error.message}`);
    }
  }

  /**
   * Get daily spending trend
   * @param {string} userId - User ID
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Array} Daily spending data
   */
  static async getDailyTrend(userId, startDate, endDate) {
    try {
      const dailyData = await Expense.getDailyTrend(userId, startDate, endDate);
      
      return dailyData.map(item => ({
        date: `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`,
        amount: item.totalAmount,
        count: item.count
      }));
    } catch (error) {
      throw new Error(`Daily trend analysis failed: ${error.message}`);
    }
  }

  /**
   * Get monthly comparison data
   * @param {string} userId - User ID
   * @param {number} months - Number of months to compare
   * @returns {Array} Monthly comparison data
   */
  static async getMonthlyComparison(userId, months = 6) {
    try {
      const monthlyData = [];
      
      for (let i = months - 1; i >= 0; i--) {
        const monthStart = moment().subtract(i, 'months').startOf('month').toDate();
        const monthEnd = moment().subtract(i, 'months').endOf('month').toDate();
        
        const expenses = await Expense.getByUserAndDateRange(userId, monthStart, monthEnd);
        const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        monthlyData.push({
          month: moment().subtract(i, 'months').format('YYYY-MM'),
          monthName: moment().subtract(i, 'months').format('MMMM YYYY'),
          totalSpent,
          expenseCount: expenses.length,
          averagePerDay: totalSpent / moment(monthEnd).daysInMonth()
        });
      }
      
      return monthlyData;
    } catch (error) {
      throw new Error(`Monthly comparison failed: ${error.message}`);
    }
  }

  /**
   * Get spending patterns and insights
   * @param {string} userId - User ID
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Object} Spending patterns and insights
   */
  static async getSpendingPatterns(userId, startDate, endDate) {
    try {
      const expenses = await Expense.getByUserAndDateRange(userId, startDate, endDate);
      
      if (expenses.length === 0) {
        return {
          patterns: [],
          insights: ['No spending data available for analysis']
        };
      }

      const patterns = [];
      const insights = [];

      // Analyze spending by day of week
      const dayOfWeekSpending = {};
      expenses.forEach(expense => {
        const dayOfWeek = moment(expense.date).format('dddd');
        dayOfWeekSpending[dayOfWeek] = (dayOfWeekSpending[dayOfWeek] || 0) + expense.amount;
      });

      const highestSpendingDay = Object.entries(dayOfWeekSpending)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (highestSpendingDay) {
        patterns.push({
          type: 'day_of_week',
          label: 'Highest spending day',
          value: highestSpendingDay[0],
          amount: highestSpendingDay[1]
        });
        
        insights.push(`You spend most on ${highestSpendingDay[0]}s`);
      }

      // Analyze spending by category
      const categorySpending = {};
      expenses.forEach(expense => {
        categorySpending[expense.category] = (categorySpending[expense.category] || 0) + expense.amount;
      });

      const topCategory = Object.entries(categorySpending)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (topCategory) {
        patterns.push({
          type: 'category',
          label: 'Top spending category',
          value: topCategory[0],
          amount: topCategory[1]
        });
        
        insights.push(`${topCategory[0]} is your biggest expense category`);
      }

      // Analyze spending frequency
      const totalDays = moment(endDate).diff(moment(startDate), 'days') + 1;
      const spendingDays = new Set(expenses.map(expense => 
        moment(expense.date).format('YYYY-MM-DD')
      )).size;
      
      const spendingFrequency = (spendingDays / totalDays) * 100;
      
      patterns.push({
        type: 'frequency',
        label: 'Spending frequency',
        value: `${Math.round(spendingFrequency)}%`,
        amount: spendingDays
      });

      if (spendingFrequency > 80) {
        insights.push('You spend money almost every day');
      } else if (spendingFrequency < 30) {
        insights.push('You have infrequent spending patterns');
      }

      // Analyze average transaction size
      const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const averageTransaction = totalSpent / expenses.length;
      
      patterns.push({
        type: 'average_transaction',
        label: 'Average transaction size',
        value: `₹${Math.round(averageTransaction).toLocaleString()}`,
        amount: averageTransaction
      });

      if (averageTransaction > 1000) {
        insights.push('You make large transactions on average');
      } else if (averageTransaction < 200) {
        insights.push('You make small transactions on average');
      }

      return {
        patterns,
        insights,
        totalExpenses: expenses.length,
        totalSpent,
        averageTransaction: Math.round(averageTransaction)
      };
    } catch (error) {
      throw new Error(`Spending patterns analysis failed: ${error.message}`);
    }
  }

  /**
   * Get comprehensive analytics summary
   * @param {string} userId - User ID
   * @param {string} period - Analysis period
   * @returns {Object} Complete analytics summary
   */
  static async getAnalyticsSummary(userId, period = 'month') {
    try {
      let startDate, endDate;
      
      switch (period) {
        case 'week':
          startDate = moment().subtract(1, 'week').startOf('day').toDate();
          endDate = moment().endOf('day').toDate();
          break;
        case 'month':
          startDate = moment().subtract(1, 'month').startOf('day').toDate();
          endDate = moment().endOf('day').toDate();
          break;
        case 'quarter':
          startDate = moment().subtract(3, 'months').startOf('day').toDate();
          endDate = moment().endOf('day').toDate();
          break;
        case 'year':
          startDate = moment().subtract(1, 'year').startOf('day').toDate();
          endDate = moment().endOf('day').toDate();
          break;
        default:
          startDate = moment().subtract(1, 'month').startOf('day').toDate();
          endDate = moment().endOf('day').toDate();
      }

      // Get all analytics data in parallel
      const [
        categoryAnalysis,
        dailyTrend,
        spendingPatterns
      ] = await Promise.all([
        this.getCategoryAnalysis(userId, startDate, endDate),
        this.getDailyTrend(userId, startDate, endDate),
        this.getSpendingPatterns(userId, startDate, endDate)
      ]);

      // Calculate total for percentage calculations
      const totalSpent = categoryAnalysis.reduce((sum, item) => sum + item.amount, 0);
      
      // Add percentages to category analysis
      categoryAnalysis.forEach(item => {
        item.percentage = totalSpent > 0 ? Math.round((item.amount / totalSpent) * 100) : 0;
      });

      return {
        period,
        dateRange: {
          start: moment(startDate).format('YYYY-MM-DD'),
          end: moment(endDate).format('YYYY-MM-DD')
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
    } catch (error) {
      throw new Error(`Analytics summary failed: ${error.message}`);
    }
  }
}

export default AnalyticsService;
