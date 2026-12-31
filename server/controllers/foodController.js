import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Food from '../models/Food.js';
import Restaurant from '../models/Restaurant.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function getAllowedFoodFields(body) {
  return {
    name: body.name,
    description: body.description,
    category: body.category,
    price: body.price,
    discountedPrice: body.discountedPrice,
    isVeg: body.isVeg,
    ingredients: body.ingredients,
    preparationTime: body.preparationTime,
    isAvailable: body.isAvailable,
  };
}

function removeUndefinedFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
}

function validateDiscountedPrice(regularPrice, discountedPrice) {
  if (
    discountedPrice !== undefined &&
    discountedPrice !== null &&
    Number(discountedPrice) >= Number(regularPrice)
  ) {
    throw new AppError(
      'Discounted price must be lower than the regular price',
      400,
    );
  }
}

async function getOwnedRestaurant(userId) {
  const restaurant = await Restaurant.findOne({
    owner: userId,
    isActive: true,
  });

  if (!restaurant) {
    throw new AppError('Create your restaurant profile before adding food', 404);
  }

  return restaurant;
}

function removeLocalFoodImage(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/foods/')) {
    return;
  }

  const uploadDirectory = fileURLToPath(
    new URL('../uploads/foods', import.meta.url),
  );
  const fullPath = path.resolve(uploadDirectory, path.basename(imagePath));

  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export const createFood = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  validateDiscountedPrice(request.body.price, request.body.discountedPrice);
  const food = await Food.create({
    ...getAllowedFoodFields(request.body),
    restaurant: restaurant._id,
  });

  response.status(201).json({
    success: true,
    food,
  });
});

export const getMyFoods = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  const foods = await Food.find({
    restaurant: restaurant._id,
    isActive: true,
  }).sort({ category: 1, name: 1 });

  response.status(200).json({
    success: true,
    foods,
  });
});

export const updateFood = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  const fields = removeUndefinedFields(getAllowedFoodFields(request.body));
  const existingFood = await Food.findOne({
    _id: request.params.id,
    restaurant: restaurant._id,
    isActive: true,
  });

  if (!existingFood) {
    throw new AppError('Food item not found', 404);
  }

  const clearDiscount =
    request.body.discountedPrice === null ||
    request.body.discountedPrice === '';
  const updatePayload = clearDiscount
    ? {
        $set: Object.fromEntries(
          Object.entries(fields).filter(([key]) => key !== 'discountedPrice'),
        ),
        $unset: { discountedPrice: '' },
      }
    : fields;

  validateDiscountedPrice(
    fields.price ?? existingFood.price,
    clearDiscount ? undefined : (fields.discountedPrice ?? existingFood.discountedPrice),
  );

  const food = await Food.findOneAndUpdate(
    {
      _id: request.params.id,
      restaurant: restaurant._id,
      isActive: true,
    },
    updatePayload,
    { new: true, runValidators: true },
  );

  response.status(200).json({
    success: true,
    food,
  });
});

export const deleteFood = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  const food = await Food.findOneAndUpdate(
    {
      _id: request.params.id,
      restaurant: restaurant._id,
      isActive: true,
    },
    { isActive: false },
    { new: true },
  );

  if (!food) {
    throw new AppError('Food item not found', 404);
  }

  response.status(200).json({
    success: true,
    message: 'Food item has been deleted',
  });
});

export const toggleFoodAvailability = asyncHandler(async (request, response) => {
  const restaurant = await getOwnedRestaurant(request.user._id);
  const food = await Food.findOneAndUpdate(
    {
      _id: request.params.id,
      restaurant: restaurant._id,
      isActive: true,
    },
    { isAvailable: request.body.isAvailable },
    { new: true, runValidators: true },
  );

  if (!food) {
    throw new AppError('Food item not found', 404);
  }

  response.status(200).json({
    success: true,
    food,
  });
});

export const uploadFoodImage = asyncHandler(async (request, response) => {
  if (!request.file) {
    throw new AppError('Please choose an image to upload', 400);
  }

  const restaurant = await getOwnedRestaurant(request.user._id);
  const food = await Food.findOne({
    _id: request.params.id,
    restaurant: restaurant._id,
    isActive: true,
  });

  if (!food) {
    removeLocalFoodImage(`/uploads/foods/${request.file.filename}`);
    throw new AppError('Food item not found', 404);
  }

  const oldImage = food.image;
  food.image = `/uploads/foods/${request.file.filename}`;
  await food.save();
  removeLocalFoodImage(oldImage);

  response.status(200).json({
    success: true,
    food,
  });
});

export const getRestaurantFoods = asyncHandler(async (request, response) => {
  const restaurant = await Restaurant.findOne({
    _id: request.params.restaurantId,
    approvalStatus: 'approved',
    isActive: true,
  }).select('-owner');

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  const query = {
    restaurant: restaurant._id,
    isActive: true,
    isAvailable: true,
  };

  if (request.query.category) {
    query.category = request.query.category;
  }

  const foods = await Food.find(query).sort({ category: 1, name: 1 });

  response.status(200).json({
    success: true,
    restaurant,
    foods,
  });
});

export const searchFoods = asyncHandler(async (request, response) => {
  const query = {
    isActive: true,
    isAvailable: true,
  };

  if (request.query.search) {
    query.$text = { $search: request.query.search };
  }

  if (request.query.category) {
    query.category = request.query.category;
  }

  const foods = await Food.find(query)
    .populate({
      path: 'restaurant',
      match: { approvalStatus: 'approved', isActive: true },
      select: 'name address rating deliveryTime',
    })
    .sort({ rating: -1, name: 1 })
    .limit(30);

  const availableFoods = foods.filter((food) => food.restaurant);

  response.status(200).json({
    success: true,
    foods: availableFoods,
  });
});

export const getFoodById = asyncHandler(async (request, response) => {
  const food = await Food.findOne({
    _id: request.params.id,
    isActive: true,
  }).populate({
    path: 'restaurant',
    match: { approvalStatus: 'approved', isActive: true },
    select: 'name address isOpen',
  });

  if (!food || !food.restaurant) {
    throw new AppError('Food item not found', 404);
  }

  response.status(200).json({
    success: true,
    food,
  });
});

