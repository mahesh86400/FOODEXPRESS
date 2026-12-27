import express from 'express';
import { body } from 'express-validator';
import {
  createReview,
  getMyReviews,
  getRestaurantReviews,
} from '../controllers/reviewController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/',
  protect,
  allowRoles('customer'),
  [
    body('orderId').isMongoId().withMessage('Invalid order identifier'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Comment cannot exceed 500 characters'),
  ],
  validate,
  createReview,
);
router.get('/my', protect, allowRoles('customer'), getMyReviews);
router.get('/restaurant/:restaurantId', getRestaurantReviews);

export default router;

