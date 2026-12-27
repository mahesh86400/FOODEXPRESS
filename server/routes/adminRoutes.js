import express from 'express';
import { body, query } from 'express-validator';
import {
  getDashboardStats,
  getDeliveryPartners,
  getOrders,
  getUsers,
  setUserStatus,
} from '../controllers/adminController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get(
  '/users',
  [
    query('role')
      .optional()
      .isIn(['customer', 'restaurant', 'delivery', 'admin'])
      .withMessage('Invalid user role'),
  ],
  validate,
  getUsers,
);
router.patch(
  '/users/:id/status',
  [
    body('isActive')
      .isBoolean()
      .withMessage('Active status must be true or false'),
  ],
  validate,
  setUserStatus,
);
router.get('/orders', getOrders);
router.get('/delivery-partners', getDeliveryPartners);

export default router;

