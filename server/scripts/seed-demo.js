import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Cart from '../models/Cart.js';
import Coupon from '../models/Coupon.js';
import Delivery from '../models/Delivery.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

const demoIds = {
  customer: new mongoose.Types.ObjectId('64b000000000000000000001'),
  owner: new mongoose.Types.ObjectId('64b000000000000000000002'),
  delivery: new mongoose.Types.ObjectId('64b000000000000000000003'),
  admin: new mongoose.Types.ObjectId('64b000000000000000000004'),
  restaurant: new mongoose.Types.ObjectId('64b000000000000000000101'),
  foods: [
    new mongoose.Types.ObjectId('64b000000000000000000201'),
    new mongoose.Types.ObjectId('64b000000000000000000202'),
    new mongoose.Types.ObjectId('64b000000000000000000203'),
  ],
  cart: new mongoose.Types.ObjectId('64b000000000000000000301'),
  coupon: new mongoose.Types.ObjectId('64b000000000000000000401'),
  deliveredOrder: new mongoose.Types.ObjectId('64b000000000000000000501'),
  cancelledOrder: new mongoose.Types.ObjectId('64b000000000000000000502'),
  deliveryRecord: new mongoose.Types.ObjectId('64b000000000000000000601'),
  review: new mongoose.Types.ObjectId('64b000000000000000000701'),
};

const demoEmails = [
  'customer@foodexpress.demo',
  'owner@foodexpress.demo',
  'delivery@foodexpress.demo',
  'admin@foodexpress.demo',
];

async function removeExistingDemoData() {
  await Review.deleteMany({
    $or: [
      { _id: demoIds.review },
      { order: demoIds.deliveredOrder },
      { customer: demoIds.customer },
    ],
  });
  await Delivery.deleteMany({
    $or: [
      { _id: demoIds.deliveryRecord },
      { order: demoIds.deliveredOrder },
      { partner: demoIds.delivery },
    ],
  });
  await Cart.deleteMany({
    $or: [{ _id: demoIds.cart }, { customer: demoIds.customer }],
  });
  await Order.deleteMany({
    $or: [
      { _id: { $in: [demoIds.deliveredOrder, demoIds.cancelledOrder] } },
      { customer: demoIds.customer },
    ],
  });
  await Coupon.deleteMany({
    $or: [{ _id: demoIds.coupon }, { code: 'DEMO20' }],
  });
  await Food.deleteMany({
    $or: [
      { _id: { $in: demoIds.foods } },
      { restaurant: demoIds.restaurant },
    ],
  });
  await Restaurant.deleteMany({
    $or: [
      { _id: demoIds.restaurant },
      { owner: demoIds.owner },
    ],
  });
  await User.deleteMany({
    $or: [
      {
        _id: {
          $in: [
            demoIds.customer,
            demoIds.owner,
            demoIds.delivery,
            demoIds.admin,
          ],
        },
      },
      { email: { $in: demoEmails } },
    ],
  });
}

async function syncRestaurantIndexes() {
  const indexes = await Restaurant.collection.indexes();
  const oldTextIndex = indexes.find(
    (index) => index.name === 'name_text_cuisineTypes_1',
  );

  if (oldTextIndex) {
    await Restaurant.collection.dropIndex(oldTextIndex.name);
  }

  await Restaurant.syncIndexes();
}

async function createDemoUsers() {
  await User.create([
    {
      _id: demoIds.customer,
      name: 'Demo Customer',
      email: 'customer@foodexpress.demo',
      phone: '9876543210',
      password: 'Demo1234',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
      addresses: [
        {
          label: 'Home',
          addressLine: '12 Lake View Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560001',
          location: {
            latitude: 12.9716,
            longitude: 77.5946,
          },
          isDefault: true,
        },
      ],
      isActive: true,
      isVerified: true,
    },
    {
      _id: demoIds.owner,
      name: 'Demo Restaurant Owner',
      email: 'owner@foodexpress.demo',
      phone: '9876543212',
      password: 'Demo1234',
      role: 'restaurant',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a',
      addresses: [],
      isActive: true,
      isVerified: true,
    },
    {
      _id: demoIds.delivery,
      name: 'Demo Delivery Partner',
      email: 'delivery@foodexpress.demo',
      phone: '9876543213',
      password: 'Demo1234',
      role: 'delivery',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
      addresses: [],
      isActive: true,
      isVerified: true,
    },
    {
      _id: demoIds.admin,
      name: 'Demo Admin',
      email: 'admin@foodexpress.demo',
      phone: '9876543214',
      password: 'Demo1234',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
      addresses: [],
      isActive: true,
      isVerified: true,
    },
  ]);
}

async function createDemoRestaurant() {
  return Restaurant.create({
    _id: demoIds.restaurant,
    owner: demoIds.owner,
    name: 'Demo Spice Kitchen',
    description:
      'A demo restaurant serving popular Indian dishes, pizzas, and desserts.',
    cuisineTypes: ['North Indian', 'Biryani', 'Pizza'],
    phone: '9876543212',
    email: 'restaurant@foodexpress.demo',
    address: {
      addressLine: '45 Food Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560002',
      location: {
        latitude: 12.975,
        longitude: 77.601,
      },
    },
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
    coverImage:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=85',
    priceForTwo: 500,
    deliveryTime: 35,
    deliveryFee: 40,
    minimumOrder: 250,
    openingHours: {
      open: '09:00',
      close: '23:00',
    },
    rating: 4.7,
    reviewCount: 1,
    approvalStatus: 'approved',
    approvedAt: new Date('2026-12-27T10:00:00Z'),
    isOpen: true,
    isActive: true,
  });
}

async function createDemoFoods() {
  return Food.create([
    {
      _id: demoIds.foods[0],
      restaurant: demoIds.restaurant,
      name: 'Hyderabadi Chicken Biryani',
      description: 'Fragrant basmati rice cooked with tender chicken and spices.',
      category: 'Biryani',
      price: 299,
      discountedPrice: 249,
      image:
        'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85',
      isVeg: false,
      ingredients: ['Chicken', 'Basmati rice', 'Yogurt', 'Spices'],
      preparationTime: 25,
      isAvailable: true,
      isActive: true,
      rating: 4.8,
      reviewCount: 12,
    },
    {
      _id: demoIds.foods[1],
      restaurant: demoIds.restaurant,
      name: 'Margherita Pizza',
      description: 'Classic pizza with tomato sauce, mozzarella, and basil.',
      category: 'Pizza',
      price: 349,
      discountedPrice: 299,
      image:
        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
      isVeg: true,
      ingredients: ['Tomato', 'Mozzarella', 'Basil', 'Olive oil'],
      preparationTime: 20,
      isAvailable: true,
      isActive: true,
      rating: 4.6,
      reviewCount: 8,
    },
    {
      _id: demoIds.foods[2],
      restaurant: demoIds.restaurant,
      name: 'Chocolate Brownie',
      description: 'Warm chocolate brownie served with chocolate sauce.',
      category: 'Desserts',
      price: 199,
      discountedPrice: 149,
      image:
        'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',
      isVeg: true,
      ingredients: ['Chocolate', 'Cocoa', 'Butter', 'Flour'],
      preparationTime: 15,
      isAvailable: true,
      isActive: true,
      rating: 4.9,
      reviewCount: 6,
    },
  ]);
}

async function createDemoCoupon() {
  return Coupon.create({
    _id: demoIds.coupon,
    code: 'DEMO20',
    description: 'Demo 20 percent discount coupon',
    discountType: 'percentage',
    discountValue: 20,
    minOrder: 200,
    maxDiscount: 100,
    usageLimit: 100,
    usedCount: 5,
    validFrom: new Date('2026-12-01T00:00:00Z'),
    validUntil: new Date('2027-12-31T23:59:59Z'),
    isActive: true,
    createdBy: demoIds.admin,
  });
}

async function createDemoOrders(coupon) {
  const deliveryAddress = {
    label: 'Home',
    addressLine: '12 Lake View Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    location: {
      latitude: 12.9716,
      longitude: 77.5946,
    },
  };
  const deliveredOrder = await Order.create({
    _id: demoIds.deliveredOrder,
    customer: demoIds.customer,
    restaurant: demoIds.restaurant,
    deliveryPartner: demoIds.delivery,
    items: [
      {
        food: demoIds.foods[0],
        name: 'Hyderabadi Chicken Biryani',
        image:
          'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85',
        price: 249,
        quantity: 2,
      },
      {
        food: demoIds.foods[2],
        name: 'Chocolate Brownie',
        image:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',
        price: 149,
        quantity: 1,
      },
    ],
    deliveryAddress,
    totals: {
      subtotal: 647,
      deliveryFee: 40,
      tax: 32.35,
      discount: 100,
      total: 619.35,
    },
    coupon: coupon._id,
    payment: {
      method: 'cod',
      status: 'paid',
      transactionId: 'COD-DEMO-001',
    },
    status: 'delivered',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date('2026-12-27T11:00:00Z'),
        note: 'Demo order placed',
      },
      {
        status: 'accepted',
        timestamp: new Date('2026-12-27T11:05:00Z'),
        note: 'Demo restaurant accepted order',
      },
      {
        status: 'preparing',
        timestamp: new Date('2026-12-27T11:10:00Z'),
        note: 'Demo food preparation started',
      },
      {
        status: 'ready_for_pickup',
        timestamp: new Date('2026-12-27T11:30:00Z'),
        note: 'Demo food is ready',
      },
      {
        status: 'assigned',
        timestamp: new Date('2026-12-27T11:35:00Z'),
        note: 'Demo delivery partner assigned',
      },
      {
        status: 'picked_up',
        timestamp: new Date('2026-12-27T11:45:00Z'),
        note: 'Demo order picked up',
      },
      {
        status: 'out_for_delivery',
        timestamp: new Date('2026-12-27T11:50:00Z'),
        note: 'Demo order is on the way',
      },
      {
        status: 'delivered',
        timestamp: new Date('2026-12-27T12:20:00Z'),
        note: 'Demo order delivered',
      },
    ],
    estimatedDeliveryAt: new Date('2026-12-27T12:35:00Z'),
    deliveredAt: new Date('2026-12-27T12:20:00Z'),
    cancelledAt: undefined,
  });

  await Order.create({
    _id: demoIds.cancelledOrder,
    customer: demoIds.customer,
    restaurant: demoIds.restaurant,
    deliveryPartner: null,
    items: [
      {
        food: demoIds.foods[1],
        name: 'Margherita Pizza',
        image:
          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
        price: 299,
        quantity: 1,
      },
    ],
    deliveryAddress,
    totals: {
      subtotal: 299,
      deliveryFee: 40,
      tax: 14.95,
      discount: 0,
      total: 353.95,
    },
    coupon: null,
    payment: {
      method: 'cod',
      status: 'pending',
      transactionId: '',
    },
    status: 'cancelled',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date('2026-12-26T18:00:00Z'),
        note: 'Demo cancelled order placed',
      },
      {
        status: 'cancelled',
        timestamp: new Date('2026-12-26T18:10:00Z'),
        note: 'Demo cancelled order',
      },
    ],
    estimatedDeliveryAt: new Date('2026-12-26T18:35:00Z'),
    deliveredAt: undefined,
    cancelledAt: new Date('2026-12-26T18:10:00Z'),
  });

  return deliveredOrder;
}

async function createDemoCart() {
  await Cart.create({
    _id: demoIds.cart,
    customer: demoIds.customer,
    restaurant: demoIds.restaurant,
    items: [
      {
        food: demoIds.foods[0],
        name: 'Hyderabadi Chicken Biryani',
        image:
          'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85',
        price: 249,
        quantity: 2,
      },
      {
        food: demoIds.foods[2],
        name: 'Chocolate Brownie',
        image:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',
        price: 149,
        quantity: 1,
      },
    ],
    totalAmount: 647,
  });
}

async function createDemoDelivery() {
  await Delivery.create({
    _id: demoIds.deliveryRecord,
    order: demoIds.deliveredOrder,
    partner: demoIds.delivery,
    restaurant: demoIds.restaurant,
    pickupAddress: {
      addressLine: '45 Food Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560002',
      location: {
        latitude: 12.975,
        longitude: 77.601,
      },
    },
    deliveryAddress: {
      label: 'Home',
      addressLine: '12 Lake View Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      location: {
        latitude: 12.9716,
        longitude: 77.5946,
      },
    },
    status: 'delivered',
    statusHistory: [
      {
        status: 'assigned',
        timestamp: new Date('2026-12-27T11:35:00Z'),
      },
      {
        status: 'picked_up',
        timestamp: new Date('2026-12-27T11:45:00Z'),
      },
      {
        status: 'out_for_delivery',
        timestamp: new Date('2026-12-27T11:50:00Z'),
      },
      {
        status: 'delivered',
        timestamp: new Date('2026-12-27T12:20:00Z'),
      },
    ],
    earnings: 40,
    pickedUpAt: new Date('2026-12-27T11:45:00Z'),
    outForDeliveryAt: new Date('2026-12-27T11:50:00Z'),
    deliveredAt: new Date('2026-12-27T12:20:00Z'),
  });
}

async function createDemoReview() {
  await Review.create({
    _id: demoIds.review,
    customer: demoIds.customer,
    restaurant: demoIds.restaurant,
    order: demoIds.deliveredOrder,
    rating: 5,
    comment: 'Excellent demo food, quick delivery, and great packaging.',
    images: [
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85',
    ],
  });
}

async function seedDemoData() {
  await connectDatabase();
  await syncRestaurantIndexes();
  await removeExistingDemoData();
  await createDemoUsers();
  await createDemoRestaurant();
  await createDemoFoods();
  const coupon = await createDemoCoupon();
  await createDemoOrders(coupon);
  await createDemoCart();
  await createDemoDelivery();
  await createDemoReview();

  console.log('FoodExpress demo data seeded successfully.');
  console.log('Customer login: customer@foodexpress.demo / Demo1234');
  console.log('Owner login: owner@foodexpress.demo / Demo1234');
  console.log('Delivery login: delivery@foodexpress.demo / Demo1234');
  console.log('Admin login: admin@foodexpress.demo / Demo1234');
}

seedDemoData()
  .catch((error) => {
    console.error('Unable to seed demo data:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
