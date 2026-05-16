const UserModel = require('../models/UserModel');
const { hashPassword } = require('../utils/helpers');
const config = require('../config');

class AuthController {
  /**
   * User registration
   */
  static async register(req, res, next) {
    try {
      const userData = req.userData; // Set by validator middleware

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists'
        });
      }

      // Hash password
      const passwordHash = await hashPassword(userData.password);

      // Create user
      const user = await UserModel.create({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        passwordHash
      });

      // Remove passwordHash from response
      const { passwordHash: _, ...userResponse } = user;

      return res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: userResponse
      });
    } catch (error) {
      if (error.message === 'An account with this email already exists') {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }

  /**
   * User login
   */
  static async login(req, res, next) {
    try {
      const credentials = req.credentials; // Set by validator middleware

      // Verify credentials
      const user = await UserModel.verifyCredentials(credentials.email, credentials.password);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req, res, next) {
    try {
      const userId = req.userId; // Set by auth middleware (if implemented)
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const user = await UserModel.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const { passwordHash, ...userResponse } = user;

      return res.json({
        success: true,
        data: userResponse
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile
   */
  static async updateProfile(req, res, next) {
    try {
      const userId = req.userId; // Set by auth middleware (if implemented)
      const { firstName, lastName, phone } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (phone) updateData.phone = phone;

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update'
        });
      }

      const user = await UserModel.update(userId, updateData);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      return res.json({
        success: true,
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
