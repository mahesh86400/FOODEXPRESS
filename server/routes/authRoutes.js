import express from 'express';
import { body } from 'express-validator';
import { getMe, login, register } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email')
      .normalizeEmail(),
    body('phone')
      .trim()
      .matches(/^[6-9]\d{9}$/)
      .withMessage('Please enter a valid 10-digit Indian phone number'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
    body('role')
      .isIn(['customer', 'restaurant', 'delivery'])
      .withMessage('Role must be customer, restaurant, or delivery'),
  ],
  validate,
  register,
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email')
      .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
    body('role')
      .optional()
      .isIn(['customer', 'restaurant', 'delivery', 'admin'])
      .withMessage('Please choose a valid login role'),
  ],
  validate,
  login,
);

router.get('/me', protect, getMe);

export default router;

