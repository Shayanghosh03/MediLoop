const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { validateRegistrationMiddleware, validateLoginMiddleware } = require('../middleware/validators');

/**
 * POST /api/auth/register - User registration
 */
router.post('/register', validateRegistrationMiddleware, AuthController.register);

/**
 * POST /api/auth/login - User login
 */
router.post('/login', validateLoginMiddleware, AuthController.login);

/**
 * GET /api/auth/profile - Get user profile (requires authentication)
 */
router.get('/profile', AuthController.getProfile);

/**
 * PATCH /api/auth/profile - Update user profile (requires authentication)
 */
router.patch('/profile', AuthController.updateProfile);

module.exports = router;
