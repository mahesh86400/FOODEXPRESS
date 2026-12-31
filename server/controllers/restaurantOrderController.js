import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

async function getOwnedRestaurant(userId) {
  const restaurant = await Restaurant.findOne({
    owner: userId,
    isActive: true,
  });

  if (!restaurant) {
    throw new AppError('Restaurant profile not found', 404);
  }

  return restaurant;
}

export const getRestaurantOrders = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  const orders = await Order.find({
    restaurant: restaurant._id,
    $or: [
      { 'payment.method': 'cod' },
      { 'payment.status': 'paid' },
    ],
  })
    .populate('customer', 'name phone')
    .populate('deliveryPartner', 'name phone')
    .sort({ createdAt: -1 });

  const activeStatuses = [
    'placed',
    'accepted',
    'preparing',
    'ready_for_pickup',
    'assigned',
    'picked_up',
    'out_for_delivery',
  ];
  const completedOrders = orders.filter(
    (order) => order.status === 'delivered',
  );
  const revenue = completedOrders.reduce(
    (total, order) => total + order.totals.total,
    0,
  );

  response.status(200).json({
    success: true,
    orders,
    stats: {
      totalOrders: orders.length,
      activeOrders: orders.filter((order) =>
        activeStatuses.includes(order.status),
      ).length,
      completedOrders: completedOrders.length,
      revenue,
    },
  });
});

export const updateRestaurantOrderStatus = asyncHandler(
  async (request, response) => {
    const restaurant = await getOwnedRestaurant(request.user._id);
    const order = await Order.findOne({
      _id: request.params.id,
      restaurant: restaurant._id,
      $or: [
        { 'payment.method': 'cod' },
        { 'payment.status': 'paid' },
      ],
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    const allowedTransitions = {
      placed: ['accepted', 'rejected'],
      accepted: ['preparing'],
      preparing: ['ready_for_pickup'],
    };
    const nextStatus = request.body.status;

    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      throw new AppError(
        `Cannot change order from ${order.status} to ${nextStatus}`,
        400,
      );
    }

    order.status = nextStatus;
    order.statusHistory.push({
      status: nextStatus,
      timestamp: new Date(),
      note: `Restaurant updated order to ${nextStatus}`,
    });
    await order.save();
    await order.populate('customer', 'name phone');
    await order.populate('deliveryPartner', 'name phone');

    response.status(200).json({
      success: true,
      order,
    });
  },
);

