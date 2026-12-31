import crypto from 'crypto';
import Razorpay from 'razorpay';
import Cart from '../models/Cart.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError('Online payment is not configured', 503);
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

function getPaymentResponse(order, razorpayOrder) {
  return {
    order,
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
  };
}

export const placeOrder = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ customer: request.user._id });

  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  const isOnlinePayment = request.body.paymentMethod !== 'cod';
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

  const subtotal = Math.round(
    orderItems.reduce((total, item) => total + item.price * item.quantity, 0) * 100,
  ) / 100;
  const deliveryFee = restaurant.deliveryFee;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const discount = 0;
  const total = Math.round((subtotal + deliveryFee + tax - discount) * 100) / 100;
  const addressSnapshot = deliveryAddress.toObject();
  delete addressSnapshot._id;
  delete addressSnapshot.isDefault;

  if (isOnlinePayment) {
    const existingOrder = await Order.findOne({
      customer: request.user._id,
      'payment.status': 'pending',
      'payment.method': { $ne: 'cod' },
      'payment.razorpayOrderId': { $ne: '' },
      status: 'placed',
    }).sort({ createdAt: -1 });

    if (existingOrder) {
      const sameRestaurant =
        existingOrder.restaurant.toString() === restaurant._id.toString();
      const sameTotal = Math.abs(existingOrder.totals.total - total) < 0.01;
      const sameItems =
        existingOrder.items.length === orderItems.length &&
        existingOrder.items.every(
          (item, index) =>
            item.food.toString() === orderItems[index].food.toString() &&
            item.quantity === orderItems[index].quantity,
        );
      const sameAddress =
        existingOrder.deliveryAddress?.addressLine === addressSnapshot.addressLine &&
        existingOrder.deliveryAddress?.pincode === addressSnapshot.pincode;

      if (sameRestaurant && sameTotal && sameItems && sameAddress) {
        const razorpayOrder = await getRazorpayClient().orders.fetch(
          existingOrder.payment.razorpayOrderId,
        );
        response.status(200).json({
          success: true,
          ...getPaymentResponse(existingOrder, razorpayOrder),
        });
        return;
      }

      existingOrder.status = 'cancelled';
      existingOrder.payment.status = 'failed';
      existingOrder.statusHistory.push({
        status: 'cancelled',
        timestamp: new Date(),
        note: 'Replaced by updated checkout cart',
      });
      await existingOrder.save();
    }
  }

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

  if (!isOnlinePayment) {
    await Cart.findByIdAndDelete(cart._id);
    await order.populate('restaurant', 'name image');
    response.status(201).json({
      success: true,
      order,
    });
    return;
  }

  try {
    const razorpayOrder = await getRazorpayClient().orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: order._id.toString(),
      notes: { foodExpressOrderId: order._id.toString() },
    });
    order.payment.razorpayOrderId = razorpayOrder.id;
    await order.save();

    response.status(201).json({
      success: true,
      ...getPaymentResponse(order, razorpayOrder),
    });
  } catch (error) {
    await Order.findByIdAndDelete(order._id);
    throw error;
  }
});

export const verifyOrderPayment = asyncHandler(async (request, response) => {
  const { orderId, razorpay_payment_id, razorpay_signature } = request.body;
  if (!orderId || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError('Payment verification fields are required', 400);
  }

  const order = await Order.findOne({
    _id: orderId,
    customer: request.user._id,
  });
  if (!order || !order.payment.razorpayOrderId) {
    throw new AppError('Payment order not found', 404);
  }
  if (!process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError('Online payment is not configured', 503);
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${order.payment.razorpayOrderId}|${razorpay_payment_id}`)
    .digest('hex');
  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(razorpay_signature);
  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    throw new AppError('Invalid payment signature', 400);
  }

  if (order.payment.status !== 'paid') {
    order.payment.status = 'paid';
    order.payment.transactionId = razorpay_payment_id;
    await order.save();
  }
  await Cart.deleteOne({ customer: request.user._id });
  await order.populate('restaurant', 'name image');

  response.status(200).json({
    success: true,
    order,
  });
});

export const handleRazorpayWebhook = asyncHandler(async (request, response) => {
  const signature = request.headers['x-razorpay-signature'];
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!signature || !webhookSecret || !Buffer.isBuffer(request.body)) {
    throw new AppError('Invalid webhook configuration or payload', 400);
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(request.body)
    .digest('hex');
  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(signature);
  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    throw new AppError('Invalid webhook signature', 400);
  }

  const event = JSON.parse(request.body.toString('utf8'));
  if (event.event === 'order.paid') {
    const paymentEntity = event.payload?.payment?.entity;
    const order = await Order.findOne({
      'payment.razorpayOrderId': paymentEntity?.order_id,
    });
    if (order && order.payment.status !== 'paid') {
      const updateResult = await Order.updateOne(
        { _id: order._id, 'payment.status': { $ne: 'paid' } },
        {
          $set: {
            'payment.status': 'paid',
            'payment.transactionId': paymentEntity.id || '',
          },
        },
      );
      if (updateResult.modifiedCount > 0) {
        await Cart.deleteOne({ customer: order.customer });
      }
    }
  }

  response.status(200).json({ success: true });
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

