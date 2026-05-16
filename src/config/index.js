require('dotenv').config();

module.exports = {
  // Database Configuration
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',
    dbName: process.env.MONGODB_DB_NAME || 'mediloop',
    collections: {
      medicines: process.env.MEDICINES_COLLECTION || 'medicines',
      users: process.env.USERS_COLLECTION || 'users'
    }
  },

  // Server Configuration
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    host: process.env.HOST || 'localhost'
  },

  // Pagination
  pagination: {
    defaultLimit: 24,
    maxLimit: 100,
    minLimit: 1
  },

  // Security
  security: {
    passwordMinLength: 6,
    saltRounds: 16,
    scryptKeyLength: 64
  },

  // Logging
  logging: {
    format: process.env.LOG_FORMAT || 'dev',
    level: process.env.LOG_LEVEL || 'info'
  }
};
