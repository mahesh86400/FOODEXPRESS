import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Restaurant from '../models/Restaurant.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function getAllowedRestaurantFields(body) {
  return {
    name: body.name,
    description: body.description,
    cuisineTypes: body.cuisineTypes,
    phone: body.phone,
    email: body.email,
    address: body.address,
    priceForTwo: body.priceForTwo,
    deliveryTime: body.deliveryTime,
    deliveryFee: body.deliveryFee,
    minimumOrder: body.minimumOrder,
    openingHours: body.openingHours,
    isOpen: body.isOpen,
  };
}

function removeUndefinedFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
}

function removeLocalRestaurantImage(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/restaurants/')) {
    return;
  }

  const fileName = path.basename(imagePath);
  const uploadDirectory = fileURLToPath(
    new URL('../uploads/restaurants', import.meta.url),
  );
  const fullPath = path.resolve(uploadDirectory, fileName);

  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export const createRestaurant = asyncHandler(async (request, response) => {
  const existingRestaurant = await Restaurant.findOne({ owner: request.user._id });

  if (existingRestaurant) {
    throw new AppError('A restaurant profile already exists for this account', 409);
  }

  const restaurant = await Restaurant.create({
    ...getAllowedRestaurantFields(request.body),
    owner: request.user._id,
  });

  response.status(201).json({
    success: true,
    restaurant,
  });
});

export const getMyRestaurant = asyncHandler(async (request, response) => {
  const restaurant = await Restaurant.findOne({ owner: request.user._id });

  if (!restaurant) {
    throw new AppError('Restaurant profile not found', 404);
  }

  response.status(200).json({
    success: true,
    restaurant,
  });
});

export const updateMyRestaurant = asyncHandler(async (request, response) => {
  const fields = removeUndefinedFields(getAllowedRestaurantFields(request.body));
  const restaurant = await Restaurant.findOneAndUpdate(
    { owner: request.user._id },
    fields,
    { new: true, runValidators: true },
  );

  if (!restaurant) {
    throw new AppError('Restaurant profile not found', 404);
  }

  response.status(200).json({
    success: true,
    restaurant,
  });
});

export const deleteMyRestaurant = asyncHandler(async (request, response) => {
  const restaurant = await Restaurant.findOneAndUpdate(
    { owner: request.user._id },
    { isActive: false },
    { new: true },
  );

  if (!restaurant) {
    throw new AppError('Restaurant profile not found', 404);
  }

  response.status(200).json({
    success: true,
    message: 'Restaurant profile has been deactivated',
  });
});

export const uploadMyRestaurantImage = asyncHandler(async (request, response) => {
  if (!request.file) {
    throw new AppError('Please choose an image to upload', 400);
  }

  const restaurant = await Restaurant.findOne({ owner: request.user._id });

  if (!restaurant) {
    removeLocalRestaurantImage(`/uploads/restaurants/${request.file.filename}`);
    throw new AppError('Restaurant profile not found', 404);
  }

  const oldImage = restaurant.image;
  restaurant.image = `/uploads/restaurants/${request.file.filename}`;
  await restaurant.save();
  removeLocalRestaurantImage(oldImage);

  response.status(200).json({
    success: true,
    restaurant,
  });
});

export const getRestaurants = asyncHandler(async (request, response) => {
  const page = Math.max(Number(request.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(request.query.limit) || 12, 1), 50);
  const skip = (page - 1) * limit;
  const query = {
    approvalStatus: 'approved',
    isActive: true,
  };

  if (request.query.search) {
    query.$text = { $search: request.query.search };
  }

  if (request.query.cuisine) {
    query.cuisineTypes = request.query.cuisine;
  }

  if (request.query.minRating) {
    query.rating = { $gte: Number(request.query.minRating) };
  }

  const [restaurants, total] = await Promise.all([
    Restaurant.find(query)
      .select('-owner')
      .sort({ rating: -1, name: 1 })
      .skip(skip)
      .limit(limit),
    Restaurant.countDocuments(query),
  ]);

  response.status(200).json({
    success: true,
    restaurants,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getRestaurantById = asyncHandler(async (request, response) => {
  const restaurant = await Restaurant.findOne({
    _id: request.params.id,
    approvalStatus: 'approved',
    isActive: true,
  }).select('-owner');

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  response.status(200).json({
    success: true,
    restaurant,
  });
});

export const getAllRestaurants = asyncHandler(async (request, response) => {
  const query = {};

  if (request.query.approvalStatus) {
    query.approvalStatus = request.query.approvalStatus;
  }

  const restaurants = await Restaurant.find(query)
    .populate('owner', 'name email phone role')
    .sort({ createdAt: -1 });

  response.status(200).json({
    success: true,
    restaurants,
  });
});

export const updateRestaurantApproval = asyncHandler(async (request, response) => {
  const restaurant = await Restaurant.findById(request.params.id);

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  restaurant.approvalStatus = request.body.approvalStatus;
  restaurant.approvedAt =
    request.body.approvalStatus === 'approved' ? new Date() : undefined;
  await restaurant.save();
  await restaurant.populate('owner', 'name email phone role');

  response.status(200).json({
    success: true,
    restaurant,
  });
});

