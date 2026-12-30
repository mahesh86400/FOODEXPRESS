import Delivery from '../models/Delivery.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

async function findPartnerDelivery(deliveryId, partnerId) {
  const delivery = await Delivery.findOne({
    _id: deliveryId,
    partner: partnerId,
  })
    .populate('order')
    .populate('restaurant', 'name');

  if (!delivery) {
    throw new AppError('Delivery assignment not found', 404);
  }

  if (!delivery.order) {
    throw new AppError('Order for this delivery was not found', 404);
  }

  if (
    delivery.order.payment.method !== 'cod' &&
    delivery.order.payment.status !== 'paid'
  ) {
    throw new AppError('Online payment must be completed before delivery', 400);
  }

  return delivery;
}

export const assignDeliveryPartner = asyncHandler(async (request, response) => {
  const order = await Order.findById(request.params.orderId).populate(
    'restaurant',
  );

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.status !== 'ready_for_pickup') {
    throw new AppError('Only ready-for-pickup orders can be assigned', 400);
  }

  if (order.payment.method !== 'cod' && order.payment.status !== 'paid') {
    throw new AppError('Online payment must be completed before delivery assignment', 400);
  }

  const partner = await User.findOne({
    _id: request.body.deliveryPartnerId,
    role: 'delivery',
    isActive: true,
  });

  if (!partner) {
    throw new AppError('Active delivery partner not found', 404);
  }

  const existingDelivery = await Delivery.findOne({ order: order._id });

  if (existingDelivery) {
    throw new AppError('This order already has a delivery assignment', 409);
  }

  const pickupAddress = order.restaurant.address.toObject();
  delete pickupAddress.location;
  const delivery = await Delivery.create({
    order: order._id,
    partner: partner._id,
    restaurant: order.restaurant._id,
    pickupAddress,
    deliveryAddress: order.deliveryAddress,
    status: 'assigned',
    statusHistory: [
      {
        status: 'assigned',
        timestamp: new Date(),
      },
    ],
    earnings: order.totals.deliveryFee,
  });

  order.deliveryPartner = partner._id;
  order.status = 'assigned';
  order.statusHistory.push({
    status: 'assigned',
    timestamp: new Date(),
    note: 'Delivery partner assigned by admin',
  });
  await order.save();

  response.status(201).json({
    success: true,
    delivery,
  });
});

export const getMyDeliveries = asyncHandler(async (request, response) => {
  const assignedDeliveries = await Delivery.find({ partner: request.user._id })
    .populate('order')
    .populate('restaurant', 'name phone address')
    .sort({ createdAt: -1 });
  const deliveries = assignedDeliveries.filter(
    (delivery) =>
      delivery.order &&
      (delivery.order.payment.method === 'cod' ||
        delivery.order.payment.status === 'paid'),
  );

  const completed = deliveries.filter(
    (delivery) => delivery.status === 'delivered',
  );
  const active = deliveries.filter(
    (delivery) => delivery.status !== 'delivered',
  );

  response.status(200).json({
    success: true,
    deliveries,
    stats: {
      totalDeliveries: deliveries.length,
      activeDeliveries: active.length,
      completedDeliveries: completed.length,
      earnings: completed.reduce(
        (total, delivery) => total + delivery.earnings,
        0,
      ),
    },
  });
});

export const markPickedUp = asyncHandler(async (request, response) => {
  const delivery = await findPartnerDelivery(
    request.params.id,
    request.user._id,
  );

  if (delivery.status !== 'assigned') {
    throw new AppError('This delivery cannot be marked as picked up', 400);
  }

  delivery.status = 'picked_up';
  delivery.pickedUpAt = new Date();
  delivery.statusHistory.push({
    status: 'picked_up',
    timestamp: new Date(),
  });
  await delivery.save();

  delivery.order.status = 'picked_up';
  delivery.order.statusHistory.push({
    status: 'picked_up',
    timestamp: new Date(),
    note: 'Delivery partner picked up the order',
  });
  await delivery.order.save();

  response.status(200).json({
    success: true,
    delivery,
  });
});

export const markOutForDelivery = asyncHandler(async (request, response) => {
  const delivery = await findPartnerDelivery(
    request.params.id,
    request.user._id,
  );

  if (delivery.status !== 'picked_up') {
    throw new AppError('This delivery cannot be marked as out for delivery', 400);
  }

  delivery.status = 'out_for_delivery';
  delivery.outForDeliveryAt = new Date();
  delivery.statusHistory.push({
    status: 'out_for_delivery',
    timestamp: new Date(),
  });
  await delivery.save();

  delivery.order.status = 'out_for_delivery';
  delivery.order.statusHistory.push({
    status: 'out_for_delivery',
    timestamp: new Date(),
    note: 'Delivery partner is on the way',
  });
  await delivery.order.save();

  response.status(200).json({
    success: true,
    delivery,
  });
});

export const markDelivered = asyncHandler(async (request, response) => {
  const delivery = await findPartnerDelivery(
    request.params.id,
    request.user._id,
  );

  if (delivery.status !== 'out_for_delivery') {
    throw new AppError('This delivery cannot be marked as delivered', 400);
  }

  delivery.status = 'delivered';
  delivery.deliveredAt = new Date();
  delivery.statusHistory.push({
    status: 'delivered',
    timestamp: new Date(),
  });
  await delivery.save();

  delivery.order.status = 'delivered';
  delivery.order.deliveredAt = new Date();
  delivery.order.statusHistory.push({
    status: 'delivered',
    timestamp: new Date(),
    note: 'Order delivered by delivery partner',
  });
  await delivery.order.save();

  response.status(200).json({
    success: true,
    delivery,
  });
});

