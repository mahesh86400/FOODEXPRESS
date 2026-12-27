import Cart from '../models/Cart.js';
import Food from '../models/Food.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

async function findAvailableFood(foodId) {
  const food = await Food.findOne({
    _id: foodId,
    isActive: true,
    isAvailable: true,
  }).populate({
    path: 'restaurant',
    match: { approvalStatus: 'approved', isActive: true },
    select: 'name',
  });

  if (!food || !food.restaurant) {
    throw new AppError('Food item is not available', 404);
  }

  return food;
}

export const getCart = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ customer: request.user._id })
    .populate('restaurant', 'name');

  response.status(200).json({
    success: true,
    cart,
  });
});

export const addToCart = asyncHandler(async (request, response) => {
  const food = await findAvailableFood(request.body.foodId);
  const quantity = Number(request.body.quantity);
  let cart = await Cart.findOne({ customer: request.user._id });

  if (cart && cart.restaurant.toString() !== food.restaurant._id.toString()) {
    throw new AppError(
      'Your cart contains items from another restaurant. Clear it before adding this item.',
      400,
    );
  }

  if (!cart) {
    cart = new Cart({
      customer: request.user._id,
      restaurant: food.restaurant._id,
      items: [],
    });
  }

  const existingItem = cart.items.find(
    (item) => item.food.toString() === food._id.toString(),
  );

  if (existingItem) {
    if (existingItem.quantity + quantity > 20) {
      throw new AppError('Maximum quantity per food item is 20', 400);
    }
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      food: food._id,
      name: food.name,
      image: food.image,
      price:
        food.discountedPrice !== undefined
          ? food.discountedPrice
          : food.price,
      quantity,
    });
  }

  await cart.save();
  await cart.populate('restaurant', 'name');

  response.status(200).json({
    success: true,
    cart,
  });
});

export const updateCartItem = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ customer: request.user._id });

  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

  const item = cart.items.find(
    (cartItem) => cartItem.food.toString() === request.params.foodId,
  );

  if (!item) {
    throw new AppError('Food item not found in cart', 404);
  }

  item.quantity = Number(request.body.quantity);
  await cart.save();
  await cart.populate('restaurant', 'name');

  response.status(200).json({
    success: true,
    cart,
  });
});

export const removeCartItem = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ customer: request.user._id });

  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.food.toString() === request.params.foodId,
  );

  if (itemIndex === -1) {
    throw new AppError('Food item not found in cart', 404);
  }

  cart.items.splice(itemIndex, 1);

  if (cart.items.length === 0) {
    await Cart.findByIdAndDelete(cart._id);
  } else {
    await cart.save();
    await cart.populate('restaurant', 'name');
  }

  response.status(200).json({
    success: true,
    cart: cart.items.length === 0 ? null : cart,
  });
});

export const clearCart = asyncHandler(async (request, response) => {
  await Cart.findOneAndDelete({ customer: request.user._id });

  response.status(200).json({
    success: true,
    cart: null,
  });
});

