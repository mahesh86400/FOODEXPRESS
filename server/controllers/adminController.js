import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (request, response) => {
  const [
    customerCount,
    restaurantCount,
    deliveryPartnerCount,
    pendingRestaurants,
    orderCount,
    revenueResult,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'restaurant' }),
    User.countDocuments({ role: 'delivery' }),
    Restaurant.countDocuments({ approvalStatus: 'pending', isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, revenue: { $sum: '$totals.total' } } },
    ]),
  ]);

  response.status(200).json({
    success: true,
    stats: {
      customers: customerCount,
      restaurants: restaurantCount,
      deliveryPartners: deliveryPartnerCount,
      pendingRestaurants,
      orders: orderCount,
      revenue: revenueResult[0]?.revenue || 0,
    },
  });
});

export const getUsers = asyncHandler(async (request, response) => {
  const query = {};

  if (request.query.role) {
    query.role = request.query.role;
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    users,
  });
});

export const setUserStatus = asyncHandler(async (request, response) => {
  const user = await User.findById(request.params.id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'admin') {
    throw new AppError('Admin accounts cannot be deactivated here', 403);
  }

  user.isActive = request.body.isActive;
  await user.save();

  response.status(200).json({
    success: true,
    user,
  });
});

export const getOrders = asyncHandler(async (request, response) => {
  const orders = await Order.find()
    .populate('customer', 'name phone')
    .populate('restaurant', 'name')
    .populate('deliveryPartner', 'name phone')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    orders,
  });
});

export const getDeliveryPartners = asyncHandler(async (request, response) => {
  const partners = await User.find({ role: 'delivery' })
    .select('-password')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    partners,
  });
});

