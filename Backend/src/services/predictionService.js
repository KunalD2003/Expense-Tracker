import moment from 'moment';
import Expense from '../models/Expense.js';

class PredictionService {
  /**
   * Calculate spending prediction for a user
   * @param {string} userId - User ID
   * @param {number} monthlyBudget - User's monthly budget
   * @param {Date} startDate - Start date for calculation (default: start of current month)
   * @param {Date} endDate - End date for calculation (default: current date)
   * @returns {Object} Prediction data
   */
  static async calculatePrediction(userId, monthlyBudget, startDate = null, endDate = null) {
    try {
      // Set default dates if not provided
      if (!startDate) {
        startDate = moment().startOf('month').toDate();
      }
      if (!endDate) {
        endDate = moment().toDate();
      }

      // Get expenses for the period
      const expenses = await Expense.getByUserAndDateRange(userId, startDate, endDate);
      
      if (expenses.length === 0) {
        return {
          message: "No expenses recorded yet this month.",
          totalSpent: 0,
          dailyAverage: 0,
          projectedTotal: 0,
          remainingBudget: monthlyBudget,
          isOverspending: false,
          overspendAmount: 0,
          overspendDate: null,
          savingsAmount: monthlyBudget,
          daysRemaining: moment().endOf('month').diff(moment(), 'days') + 1
        };
      }

      // Calculate basic metrics
      const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const daysElapsed = moment(endDate).diff(moment(startDate), 'days') + 1;
      const dailyAverage = totalSpent / daysElapsed;
      
      // Calculate days in current month
      const daysInMonth = moment().daysInMonth();
      const projectedTotal = dailyAverage * daysInMonth;
      
      // Calculate remaining budget
      const remainingBudget = monthlyBudget - totalSpent;
      
      // Determine if overspending
      const isOverspending = projectedTotal > monthlyBudget;
      const overspendAmount = isOverspending ? projectedTotal - monthlyBudget : 0;
      
      // Calculate when budget will be exhausted (if overspending)
      let overspendDate = null;
      if (isOverspending && dailyAverage > 0) {
        const daysToExhaustion = Math.ceil(monthlyBudget / dailyAverage);
        overspendDate = moment(startDate).add(daysToExhaustion - 1, 'days').format('YYYY-MM-DD');
      }
      
      // Calculate potential savings
      const savingsAmount = isOverspending ? 0 : monthlyBudget - projectedTotal;
      
      // Days remaining in month
      const daysRemaining = moment().endOf('month').diff(moment(), 'days') + 1;
      
      // Generate prediction message
      let message;
      if (isOverspending) {
        if (overspendDate) {
          const dayOfMonth = moment(overspendDate).date();
          message = `At this rate, you'll overspend by ₹${overspendAmount.toLocaleString('en-IN')} by day ${dayOfMonth}`;
        } else {
          message = `At this rate, you'll overspend by ₹${overspendAmount.toLocaleString('en-IN')} this month`;
        }
      } else {
        message = `You are on track to save ₹${savingsAmount.toLocaleString('en-IN')} this month`;
      }

      return {
        message,
        totalSpent,
        dailyAverage,
        projectedTotal,
        remainingBudget,
        isOverspending,
        overspendAmount,
        overspendDate,
        savingsAmount,
        daysRemaining,
        daysElapsed,
        daysInMonth
      };
    } catch (error) {
      throw new Error(`Prediction calculation failed: ${error.message}`);
    }
  }

  /**
   * Get spending trends and insights
   * @param {string} userId - User ID
   * @param {string} period - Period for analysis ('week', 'month', 'quarter', 'year')
   * @returns {Object} Trend analysis
   */
  static async getSpendingTrends(userId, period = 'month') {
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

      const expenses = await Expense.getByUserAndDateRange(userId, startDate, endDate);
      
      if (expenses.length === 0) {
        return {
          totalSpent: 0,
          averageDaily: 0,
          trend: 'stable',
          insights: ['No spending data available for analysis']
        };
      }

      // Calculate daily spending
      const dailySpending = {};
      expenses.forEach(expense => {
        const date = moment(expense.date).format('YYYY-MM-DD');
        dailySpending[date] = (dailySpending[date] || 0) + expense.amount;
      });

      // Calculate trend
      const dailyAmounts = Object.values(dailySpending);
      const averageDaily = dailyAmounts.reduce((sum, amount) => sum + amount, 0) / dailyAmounts.length;
      
      // Simple trend calculation (comparing first half vs second half)
      const midPoint = Math.floor(dailyAmounts.length / 2);
      const firstHalf = dailyAmounts.slice(0, midPoint);
      const secondHalf = dailyAmounts.slice(midPoint);
      
      const firstHalfAvg = firstHalf.reduce((sum, amount) => sum + amount, 0) / firstHalf.length;
      const secondHalfAvg = secondHalf.reduce((sum, amount) => sum + amount, 0) / secondHalf.length;
      
      let trend = 'stable';
      const changePercent = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
      
      if (changePercent > 10) {
        trend = 'increasing';
      } else if (changePercent < -10) {
        trend = 'decreasing';
      }

      // Generate insights
      const insights = [];
      const totalSpent = dailyAmounts.reduce((sum, amount) => sum + amount, 0);
      
      if (trend === 'increasing') {
        insights.push('Your spending is increasing over time');
      } else if (trend === 'decreasing') {
        insights.push('Your spending is decreasing over time');
      } else {
        insights.push('Your spending is relatively stable');
      }

      if (averageDaily > 1000) {
        insights.push('You have high daily spending');
      } else if (averageDaily < 200) {
        insights.push('You have low daily spending');
      }

      return {
        totalSpent,
        averageDaily,
        trend,
        insights,
        dailySpending,
        period
      };
    } catch (error) {
      throw new Error(`Trend analysis failed: ${error.message}`);
    }
  }

  /**
   * Get budget health score (0-100)
   * @param {string} userId - User ID
   * @param {number} monthlyBudget - User's monthly budget
   * @returns {Object} Budget health analysis
   */
  static async getBudgetHealth(userId, monthlyBudget) {
    try {
      const startOfMonth = moment().startOf('month').toDate();
      const endOfMonth = moment().endOf('month').toDate();
      const currentDate = moment().toDate();
      
      const expenses = await Expense.getByUserAndDateRange(userId, startOfMonth, currentDate);
      const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      // Calculate budget utilization
      const daysElapsed = moment(currentDate).diff(moment(startOfMonth), 'days') + 1;
      const daysInMonth = moment().daysInMonth();
      const expectedSpent = (monthlyBudget * daysElapsed) / daysInMonth;
      
      const utilizationPercent = (totalSpent / expectedSpent) * 100;
      
      // Calculate health score
      let healthScore = 100;
      
      if (utilizationPercent > 100) {
        healthScore = Math.max(0, 100 - (utilizationPercent - 100) * 2);
      } else if (utilizationPercent < 50) {
        healthScore = Math.min(100, 50 + utilizationPercent);
      }
      
      // Determine health status
      let status = 'excellent';
      if (healthScore < 20) {
        status = 'critical';
      } else if (healthScore < 40) {
        status = 'poor';
      } else if (healthScore < 60) {
        status = 'fair';
      } else if (healthScore < 80) {
        status = 'good';
      }
      
      return {
        healthScore: Math.round(healthScore),
        status,
        utilizationPercent: Math.round(utilizationPercent),
        totalSpent,
        expectedSpent: Math.round(expectedSpent),
        remainingBudget: monthlyBudget - totalSpent,
        daysElapsed,
        daysInMonth
      };
    } catch (error) {
      throw new Error(`Budget health calculation failed: ${error.message}`);
    }
  }
}

export default PredictionService;
