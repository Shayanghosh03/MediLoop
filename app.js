require('dotenv').config();
const createError = require('http-errors');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');

// Import configuration
const config = require('./src/config');

// Import routes
const pagesRouter = require('./src/routes/pages');
const authRouter = require('./src/routes/auth');
const medicinesRouter = require('./src/routes/medicines');

// Import middleware
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');
const { getDatabase } = require('./src/config/database');

// Initialize Database
getDatabase();


// Create Express app
const app = express();

// ============ VIEW ENGINE SETUP ============
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ============ MIDDLEWARE SETUP ============
app.use(logger(config.logging.format));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ============ ROUTES ============
// Pages and health check routes
app.use('/', pagesRouter);

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/medicines', medicinesRouter);

// Alternative donation endpoint (for backward compatibility)
app.post('/api/donations', (req, res, next) => {
  req.path = '/api/medicines';
  medicinesRouter(req, res, next);
});

// ============ ERROR HANDLING ============
// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

module.exports = app;
