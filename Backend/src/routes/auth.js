import express from 'express';
import {
  register,
  login,
  getMe,
  logout,
  refreshToken
} from '../controllers/authController.js';
import { validate } from '../middleware/validation.js';
import { validationSchemas } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', validate(validationSchemas.register), register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validate(validationSchemas.login), login);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticate, getMe);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', authenticate, logout);

// @route   POST /api/auth/refresh
// @desc    Refresh token
// @access  Public
router.post('/refresh', refreshToken);

export default router;
