import express from 'express';
import { body } from 'express-validator';
import {
  assignDeliveryPartner,
  getMyDeliveries,
  markDelivered,
  markOutForDelivery,
  markPickedUp,
} from '../controllers/deliveryController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/assign/:orderId',
  protect,
  allowRoles('admin'),
  [
    body('deliveryPartnerId')
      .isMongoId()
      .withMessage('Invalid delivery partner identifier'),
  ],
  validate,
  assignDeliveryPartner,
);

router.get('/my', protect, allowRoles('delivery'), getMyDeliveries);
router.patch(
  '/:id/pickup',
  protect,
  allowRoles('delivery'),
  markPickedUp,
);
router.patch(
  '/:id/out-for-delivery',
  protect,
  allowRoles('delivery'),
  markOutForDelivery,
);
router.patch(
  '/:id/deliver',
  protect,
  allowRoles('delivery'),
  markDelivered,
);

export default router;

