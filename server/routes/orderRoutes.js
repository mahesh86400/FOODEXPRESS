import express from 'express';
import { body } from 'express-validator';
import {
  getMyOrders,
  getOrderById,
  placeOrder,
  verifyOrderPayment,
} from '../controllers/orderController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('customer'));

router.get('/', getMyOrders);
router.post('/verify-payment', verifyOrderPayment);
router.post(
  '/',
  [
    body('addressId').isMongoId().withMessage('Invalid delivery address'),
    body('paymentMethod')
      .isIn([
        'cod',
        'upi',
        'google_pay',
        'phonepe',
        'paytm',
        'credit_card',
        'debit_card',
        'net_banking',
      ])
      .withMessage('Please choose a valid payment method'),
  ],
  validate,
  placeOrder,
);
router.get('/:id', getOrderById);

export default router;

