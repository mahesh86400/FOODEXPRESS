import express from 'express';
import { body } from 'express-validator';
import {
  createFood,
  deleteFood,
  getFoodById,
  getMyFoods,
  getRestaurantFoods,
  searchFoods,
  toggleFoodAvailability,
  updateFood,
  uploadFoodImage,
} from '../controllers/foodController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { uploadFoodImage as uploadFoodImageMiddleware } from '../middleware/upload.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const categories = [
  'Biryani',
  'Pizza',
  'Burger',
  'Chinese',
  'South Indian',
  'North Indian',
  'Desserts',
  'Beverages',
  'Snacks',
  'Other',
];

const createFoodFields = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Food name must be between 2 and 150 characters'),
  body('category')
    .isIn(categories)
    .withMessage('Please choose a valid food category'),
  body('price')
    .isFloat({ min: 1 })
    .withMessage('Price must be at least 1'),
  body('discountedPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discounted price cannot be negative'),
  body('preparationTime')
    .isInt({ min: 5, max: 180 })
    .withMessage('Preparation time must be between 5 and 180 minutes'),
];

const updateFoodFields = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Food name must be between 2 and 150 characters'),
  body('category')
    .optional()
    .isIn(categories)
    .withMessage('Please choose a valid food category'),
  body('price')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Price must be at least 1'),
  body('discountedPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discounted price cannot be negative'),
  body('preparationTime')
    .optional()
    .isInt({ min: 5, max: 180 })
    .withMessage('Preparation time must be between 5 and 180 minutes'),
];

router.get('/my', protect, allowRoles('restaurant'), getMyFoods);
router.post(
  '/my',
  protect,
  allowRoles('restaurant'),
  createFoodFields,
  validate,
  createFood,
);
router.put(
  '/:id',
  protect,
  allowRoles('restaurant'),
  updateFoodFields,
  validate,
  updateFood,
);
router.delete('/:id', protect, allowRoles('restaurant'), deleteFood);
router.patch(
  '/:id/availability',
  protect,
  allowRoles('restaurant'),
  [
    body('isAvailable')
      .isBoolean()
      .withMessage('Availability must be true or false'),
  ],
  validate,
  toggleFoodAvailability,
);
router.patch(
  '/:id/image',
  protect,
  allowRoles('restaurant'),
  uploadFoodImageMiddleware,
  uploadFoodImage,
);

router.get('/restaurant/:restaurantId', getRestaurantFoods);
router.get('/search', searchFoods);
router.get('/:id', getFoodById);

export default router;

