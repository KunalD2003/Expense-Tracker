// MongoDB initialization script
db = db.getSiblingDB('balance-tracker');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'password'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50
        },
        email: {
          bsonType: 'string',
          pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
        },
        password: {
          bsonType: 'string',
          minLength: 6
        },
        monthlyBudget: {
          bsonType: 'number',
          minimum: 0
        }
      }
    }
  }
});

db.createCollection('expenses', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['user', 'amount', 'category', 'date'],
      properties: {
        user: {
          bsonType: 'objectId'
        },
        amount: {
          bsonType: 'number',
          minimum: 0.01,
          maximum: 999999999
        },
        category: {
          bsonType: 'string',
          enum: ['Food', 'Travel', 'Shopping', 'Bills', 'Others']
        },
        date: {
          bsonType: 'date'
        },
        notes: {
          bsonType: 'string',
          maxLength: 500
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });

db.expenses.createIndex({ user: 1, date: -1 });
db.expenses.createIndex({ user: 1, category: 1, date: -1 });
db.expenses.createIndex({ user: 1, date: 1 });
db.expenses.createIndex({ user: 1, amount: -1 });

print('Database initialized successfully');
