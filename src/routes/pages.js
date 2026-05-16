const express = require('express');
const router = express.Router();

/**
 * GET / - Home page
 */
router.get('/', (req, res) => {
  res.render('index', { title: 'MediLoop - Medication Sharing & Donation' });
});

/**
 * GET /login - Login page
 */
router.get('/login', (req, res) => {
  res.render('login', { title: 'Login - MediLoop' });
});

/**
 * GET /signup - Registration page
 */
router.get('/signup', (req, res) => {
  res.render('signup', { title: 'Sign Up - MediLoop' });
});

/**
 * GET /donate - Donate medicine page
 */
router.get('/donate', (req, res) => {
  res.render('donate', { title: 'Donate Medicine - MediLoop' });
});

/**
 * GET /find - Find medicine page
 */
router.get('/find', (req, res) => {
  res.render('find', { title: 'Find Medicine - MediLoop' });
});

/**
 * GET /deliver - Deliver medicine page
 */
router.get('/deliver', (req, res) => {
  res.render('deliver', { title: 'Deliver Medicine - MediLoop' });
});

/**
 * GET /profile - User profile page
 */
router.get('/profile', (req, res) => {
  res.render('profile', { title: 'My Profile - MediLoop' });
});

/**
 * GET /verify - Verify medicine page
 */
router.get('/verify', (req, res) => {
  res.render('verify', { title: 'Verify Medicine - MediLoop' });
});

/**
 * GET /api/health - Health check endpoint
 */
router.get('/api/health', async (req, res, next) => {
  try {
    const { getDatabase } = require('../config/database');
    await getDatabase();
    res.json({
      status: 'ok',
      message: 'MediLoop backend running',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      message: 'MediLoop backend running, but MongoDB is unavailable',
      error: error.message
    });
  }
});

module.exports = router;
