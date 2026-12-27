import express from 'express';
import { body } from 'express-validator';
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('customer'));

router.get('/', getCart);
router.post(
  '/items',
  [
    body('foodId').isMongoId().withMessage('Invalid food identifier'),
    body('quantity')
      .isInt({ min: 1, max: 20 })
      .withMessage('Quantity must be between 1 and 20'),
  ],
  validate,
  addToCart,
);
router.patch(
  '/items/:foodId',
  [
    body('quantity')
      .isInt({ min: 1, max: 20 })
      .withMessage('Quantity must be between 1 and 20'),
  ],
  validate,
  updateCartItem,
);
router.delete('/items/:foodId', removeCartItem);
router.delete('/', clearCart);

export default router;

