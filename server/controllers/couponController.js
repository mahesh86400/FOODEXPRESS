import Coupon from '../models/Coupon.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function getCouponFields(body) {
  return {
    code: body.code,
    description: body.description,
    discountType: body.discountType,
    discountValue: body.discountValue,
    minOrder: body.minOrder,
    maxDiscount: body.maxDiscount,
    usageLimit: body.usageLimit,
    validFrom: body.validFrom,
    validUntil: body.validUntil,
    isActive: body.isActive,
  };
}

function removeUndefinedFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
}

export const createCoupon = asyncHandler(async (request, response) => {
  const existingCoupon = await Coupon.findOne({
    code: request.body.code.toUpperCase(),
  });

  if (existingCoupon) {
    throw new AppError('Coupon code already exists', 409);
  }

  const coupon = await Coupon.create({
    ...getCouponFields(request.body),
    createdBy: request.user._id,
  });

  response.status(201).json({
    success: true,
    coupon,
  });
});

export const getCoupons = asyncHandler(async (request, response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    coupons,
  });
});

export const updateCoupon = asyncHandler(async (request, response) => {
  const fields = removeUndefinedFields(getCouponFields(request.body));
  const coupon = await Coupon.findByIdAndUpdate(
    request.params.id,
    fields,
    { new: true, runValidators: true },
  );

  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  response.status(200).json({
    success: true,
    coupon,
  });
});

export const deleteCoupon = asyncHandler(async (request, response) => {
  const coupon = await Coupon.findByIdAndUpdate(
    request.params.id,
    { isActive: false },
    { new: true },
  );

  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  response.status(200).json({
    success: true,
    coupon,
  });
});

