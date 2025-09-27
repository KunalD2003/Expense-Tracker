import Joi from 'joi';

// Validation middleware factory
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errorDetails
      });
    }

    req.body = value;
    next();
  };
};

// Validation schemas
export const validationSchemas = {
  // User registration
  register: Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 50 characters',
        'any.required': 'Name is required'
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
      }),
    monthlyBudget: Joi.number()
      .min(0)
      .optional()
      .messages({
        'number.min': 'Monthly budget cannot be negative'
      })
  }),

  // User login
  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  // Expense creation
  createExpense: Joi.object({
    amount: Joi.number()
      .min(0.01)
      .max(999999999)
      .required()
      .messages({
        'number.min': 'Amount must be greater than 0',
        'number.max': 'Amount is too large',
        'any.required': 'Amount is required'
      }),
    category: Joi.string()
      .valid('Food', 'Travel', 'Shopping', 'Bills', 'Others')
      .required()
      .messages({
        'any.only': 'Category must be one of: Food, Travel, Shopping, Bills, Others',
        'any.required': 'Category is required'
      }),
    date: Joi.date()
      .max('now')
      .required()
      .messages({
        'date.max': 'Expense date cannot be in the future',
        'any.required': 'Date is required'
      }),
    notes: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 500 characters'
      }),
    tags: Joi.array()
      .items(Joi.string().max(20))
      .optional()
      .messages({
        'string.max': 'Each tag cannot exceed 20 characters'
      }),
    paymentMethod: Joi.string()
      .valid('cash', 'card', 'upi', 'netbanking', 'wallet', 'other')
      .optional()
      .default('cash')
  }),

  // Expense update
  updateExpense: Joi.object({
    amount: Joi.number()
      .min(0.01)
      .max(999999999)
      .optional()
      .messages({
        'number.min': 'Amount must be greater than 0',
        'number.max': 'Amount is too large'
      }),
    category: Joi.string()
      .valid('Food', 'Travel', 'Shopping', 'Bills', 'Others')
      .optional()
      .messages({
        'any.only': 'Category must be one of: Food, Travel, Shopping, Bills, Others'
      }),
    date: Joi.date()
      .max('now')
      .optional()
      .messages({
        'date.max': 'Expense date cannot be in the future'
      }),
    notes: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 500 characters'
      }),
    tags: Joi.array()
      .items(Joi.string().max(20))
      .optional()
      .messages({
        'string.max': 'Each tag cannot exceed 20 characters'
      }),
    paymentMethod: Joi.string()
      .valid('cash', 'card', 'upi', 'netbanking', 'wallet', 'other')
      .optional()
  }),

  // Budget update
  updateBudget: Joi.object({
    monthlyBudget: Joi.number()
      .min(0)
      .required()
      .messages({
        'number.min': 'Monthly budget cannot be negative',
        'any.required': 'Monthly budget is required'
      }),
    currency: Joi.string()
      .valid('INR', 'USD', 'EUR', 'GBP')
      .optional()
  }),

  // Query parameters for expenses
  expenseQuery: Joi.object({
    month: Joi.string()
      .pattern(/^\d{4}-\d{2}$/)
      .optional()
      .messages({
        'string.pattern.base': 'Month must be in YYYY-MM format'
      }),
    year: Joi.number()
      .integer()
      .min(2020)
      .max(2030)
      .optional(),
    category: Joi.string()
      .valid('Food', 'Travel', 'Shopping', 'Bills', 'Others')
      .optional(),
    startDate: Joi.date()
      .optional(),
    endDate: Joi.date()
      .min(Joi.ref('startDate'))
      .optional(),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .optional()
      .default(50),
    page: Joi.number()
      .integer()
      .min(1)
      .optional()
      .default(1)
  }),

  // Analytics query
  analyticsQuery: Joi.object({
    period: Joi.string()
      .valid('week', 'month', 'quarter', 'year')
      .optional()
      .default('month'),
    startDate: Joi.date()
      .optional(),
    endDate: Joi.date()
      .min(Joi.ref('startDate'))
      .optional()
  })
};

// Validate query parameters
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));

      return res.status(400).json({
        success: false,
        message: 'Query validation failed',
        errors: errorDetails
      });
    }

    req.query = value;
    next();
  };
};
