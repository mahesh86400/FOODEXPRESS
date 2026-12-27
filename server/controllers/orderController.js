import Cart from '../models/Cart.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const placeOrder = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ customer: request.user._id });

  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  const customer = await User.findById(request.user._id);
  const deliveryAddress = customer.addresses.id(request.body.addressId);

  if (!deliveryAddress) {
    throw new AppError('Delivery address not found', 404);
  }

  const restaurant = await Restaurant.findOne({
    _id: cart.restaurant,
    approvalStatus: 'approved',
    isActive: true,
  });

  if (!restaurant) {
    throw new AppError('Restaurant is not available', 404);
  }

  const foodIds = cart.items.map((item) => item.food);
  const foods = await Food.find({
    _id: { $in: foodIds },
    isActive: true,
    isAvailable: true,
  });
  const foodMap = new Map(
    foods.map((food) => [food._id.toString(), food]),
  );

  const orderItems = cart.items.map((cartItem) => {
    const food = foodMap.get(cartItem.food.toString());

    if (!food || food.restaurant.toString() !== restaurant._id.toString()) {
      throw new AppError('A cart item is no longer available', 400);
    }

    return {
      food: food._id,
      name: food.name,
      image: food.image,
      price: food.discountedPrice ?? food.price,
      quantity: cartItem.quantity,
    };
  });

  const subtotal = orderItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const deliveryFee = restaurant.deliveryFee;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const discount = 0;
  const total = subtotal + deliveryFee + tax - discount;
  const addressSnapshot = deliveryAddress.toObject();
  delete addressSnapshot._id;
  delete addressSnapshot.isDefault;

  const order = await Order.create({
    customer: request.user._id,
    restaurant: restaurant._id,
    items: orderItems,
    deliveryAddress: addressSnapshot,
    totals: {
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
    },
    payment: {
      method: request.body.paymentMethod,
      status: 'pending',
      transactionId: '',
    },
    status: 'placed',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date(),
        note: 'Order placed by customer',
      },
    ],
    estimatedDeliveryAt: new Date(
      Date.now() + restaurant.deliveryTime * 60 * 1000,
    ),
  });

  await Cart.findByIdAndDelete(cart._id);

  response.status(201).json({
    success: true,
    order,
  });
});

export const getMyOrders = asyncHandler(async (request, response) => {
  const orders = await Order.find({ customer: request.user._id })
    .populate('restaurant', 'name image')
    .populate('deliveryPartner', 'name phone')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    orders,
  });
});

export const getOrderById = asyncHandler(async (request, response) => {
  const order = await Order.findOne({
    _id: request.params.id,
    customer: request.user._id,
  })
    .populate('restaurant', 'name image phone address')
    .populate('deliveryPartner', 'name phone');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  response.status(200).json({
    success: true,
    order,
  });
});

