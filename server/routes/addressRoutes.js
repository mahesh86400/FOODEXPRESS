import express from 'express';
import { body } from 'express-validator';
import {
  addAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from '../controllers/addressController.js';
import { allowRoles, protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect, allowRoles('customer'));

const addressFields = [
  body('label').optional().trim().isLength({ max: 50 }),
  body('addressLine')
    .trim()
    .notEmpty()
    .withMessage('Address line is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pincode')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must contain 6 digits'),
  body('isDefault').optional().isBoolean(),
];

router.get('/', getAddresses);
router.post('/', addressFields, validate, addAddress);
router.put('/:id', addressFields, validate, updateAddress);
router.delete('/:id', deleteAddress);
router.patch('/:id/default', setDefaultAddress);

export default router;

