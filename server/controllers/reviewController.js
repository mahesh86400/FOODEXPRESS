import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createReview = asyncHandler(async (request, response) => {
  const order = await Order.findOne({
    _id: request.body.orderId,
    customer: request.user._id,
    status: 'delivered',
  });

  if (!order) {
    throw new AppError(
      'Only delivered orders can be reviewed by their customer',
      400,
    );
  }

  const existingReview = await Review.findOne({
    order: order._id,
    customer: request.user._id,
  });

  if (existingReview) {
    throw new AppError('This order has already been reviewed', 409);
  }

  const review = await Review.create({
    customer: request.user._id,
    restaurant: order.restaurant,
    order: order._id,
    rating: request.body.rating,
    comment: request.body.comment,
  });

  const ratingStats = await Review.aggregate([
    { $match: { restaurant: order.restaurant } },
    {
      $group: {
        _id: '$restaurant',
        average: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  await Restaurant.findByIdAndUpdate(order.restaurant, {
    rating: Math.round(ratingStats[0].average * 10) / 10,
    reviewCount: ratingStats[0].count,
  });

  response.status(201).json({
    success: true,
    review,
  });
});

export const getRestaurantReviews = asyncHandler(async (request, response) => {
  const reviews = await Review.find({
    restaurant: request.params.restaurantId,
  })
    .populate('customer', 'name')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    reviews,
  });
});

export const getMyReviews = asyncHandler(async (request, response) => {
  const reviews = await Review.find({ customer: request.user._id })
    .populate('restaurant', 'name')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    reviews,
  });
});

