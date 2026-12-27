import express from 'express';
import { body } from 'express-validator';
import {
  createCoupon,
  deleteCoupon,
  getCoupons,
  updateCoupon,
} from '../controllers/couponController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('admin'));

const couponFields = [
  body('code')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Coupon code must be between 3 and 30 characters'),
  body('discountType')
    .optional()
    .isIn(['percentage', 'fixed'])
    .withMessage('Discount type is invalid'),
  body('discountValue')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Discount value must be at least 1'),
  body('minOrder')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum order cannot be negative'),
  body('maxDiscount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum discount cannot be negative'),
  body('usageLimit')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Usage limit cannot be negative'),
  body('validFrom').optional().isISO8601().withMessage('Invalid valid-from date'),
  body('validUntil').optional().isISO8601().withMessage('Invalid valid-until date'),
];

router.get('/', getCoupons);
router.post('/', couponFields, validate, createCoupon);
router.put('/:id', couponFields, validate, updateCoupon);
router.delete('/:id', deleteCoupon);

export default router;

