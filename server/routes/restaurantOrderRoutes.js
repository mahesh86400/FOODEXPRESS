import express from 'express';
import { body } from 'express-validator';
import {
  getRestaurantOrders,
  updateRestaurantOrderStatus,
} from '../controllers/restaurantOrderController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('restaurant'));

router.get('/', getRestaurantOrders);
router.patch(
  '/:id/status',
  [
    body('status')
      .isIn(['accepted', 'rejected', 'preparing', 'ready_for_pickup'])
      .withMessage('Invalid restaurant order status'),
  ],
  validate,
  updateRestaurantOrderStatus,
);

export default router;

