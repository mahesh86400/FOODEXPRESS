import express from 'express';
import { body } from 'express-validator';
import {
  createRestaurant,
  deleteMyRestaurant,
  getAllRestaurants,
  getMyRestaurant,
  getRestaurantById,
  getRestaurants,
  updateMyRestaurant,
  updateRestaurantApproval,
  uploadMyRestaurantImage,
} from '../controllers/restaurantController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { uploadRestaurantImage } from '../middleware/upload.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const restaurantFields = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Restaurant name must be between 2 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('cuisineTypes')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one cuisine type is required'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit phone number'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid restaurant email')
    .normalizeEmail(),
  body('address.addressLine')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Address line is required'),
  body('address.city').optional().trim().notEmpty().withMessage('City is required'),
  body('address.state').optional().trim().notEmpty().withMessage('State is required'),
  body('address.pincode')
    .optional()
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must contain 6 digits'),
  body('priceForTwo')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Price for two must be at least 1'),
  body('deliveryTime')
    .optional()
    .isInt({ min: 10, max: 180 })
    .withMessage('Delivery time must be between 10 and 180 minutes'),
  body('deliveryFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Delivery fee cannot be negative'),
  body('minimumOrder')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum order cannot be negative'),
];

router.get('/', getRestaurants);
router.get('/admin/all', protect, allowRoles('admin'), getAllRestaurants);
router.patch(
  '/admin/:id/approval',
  protect,
  allowRoles('admin'),
  [
    body('approvalStatus')
      .isIn(['pending', 'approved', 'rejected'])
      .withMessage('Approval status is invalid'),
  ],
  validate,
  updateRestaurantApproval,
);

router.get('/my', protect, allowRoles('restaurant'), getMyRestaurant);
router.post(
  '/my',
  protect,
  allowRoles('restaurant'),
  restaurantFields,
  validate,
  createRestaurant,
);
router.put(
  '/my',
  protect,
  allowRoles('restaurant'),
  restaurantFields,
  validate,
  updateMyRestaurant,
);
router.delete('/my', protect, allowRoles('restaurant'), deleteMyRestaurant);
router.patch(
  '/my/image',
  protect,
  allowRoles('restaurant'),
  uploadRestaurantImage,
  uploadMyRestaurantImage,
);

router.get('/:id', getRestaurantById);

export default router;

