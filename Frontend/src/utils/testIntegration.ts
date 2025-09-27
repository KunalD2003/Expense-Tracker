// Test script to verify backend integration
import { authAPI, expensesAPI, budgetAPI, analyticsAPI } from '../services/api';

export const testBackendIntegration = async () => {
  console.log('🧪 Testing Backend Integration...');
  
  try {
    // Test 1: Health Check
    console.log('1. Testing health check...');
    const healthResponse = await fetch('http://localhost:5000/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    
    // Test 2: Register a test user
    console.log('2. Testing user registration...');
    const testUser = {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'testpassword123',
      monthlyBudget: 50000
    };
    
    const registerResponse = await authAPI.register(testUser);
    console.log('✅ Registration successful:', registerResponse.data);
    
    // Store token for further tests
    const token = registerResponse.data.data.token;
    localStorage.setItem('token', token);
    
    // Test 3: Get current user
    console.log('3. Testing get current user...');
    const meResponse = await authAPI.getMe();
    console.log('✅ Get user successful:', meResponse.data);
    
    // Test 4: Create an expense
    console.log('4. Testing expense creation...');
    const expenseData = {
      amount: 1000,
      category: 'Food' as const,
      date: new Date().toISOString().split('T')[0],
      notes: 'Test expense',
      paymentMethod: 'card'
    };
    
    const expenseResponse = await expensesAPI.createExpense(expenseData);
    console.log('✅ Expense creation successful:', expenseResponse.data);
    
    // Test 5: Get expenses
    console.log('5. Testing get expenses...');
    const expensesResponse = await expensesAPI.getExpenses();
    console.log('✅ Get expenses successful:', expensesResponse.data);
    
    // Test 6: Get budget prediction
    console.log('6. Testing budget prediction...');
    const predictionResponse = await budgetAPI.getPrediction();
    console.log('✅ Budget prediction successful:', predictionResponse.data);
    
    // Test 7: Get analytics
    console.log('7. Testing analytics...');
    const analyticsResponse = await analyticsAPI.getAnalytics();
    console.log('✅ Analytics successful:', analyticsResponse.data);
    
    console.log('🎉 All tests passed! Backend integration is working correctly.');
    
    return {
      success: true,
      message: 'All tests passed successfully'
    };
    
  } catch (error: any) {
    console.error('❌ Test failed:', error);
    return {
      success: false,
      message: error.message || 'Test failed'
    };
  }
};

// Export for use in development
if (import.meta.env.DEV) {
  (window as any).testBackendIntegration = testBackendIntegration;
}

