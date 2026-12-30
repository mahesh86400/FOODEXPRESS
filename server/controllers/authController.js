import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createToken } from '../utils/token.js';

function sendAuthResponse(user, statusCode, response) {
  const token = createToken(user._id);
  const safeUser = user.toObject();
  delete safeUser.password;

  response.status(statusCode).json({
    success: true,
    token,
    user: safeUser,
  });
}

export const register = asyncHandler(async (request, response) => {
  const { name, email, phone, password, role } = request.body;

  if (role === 'admin') {
    throw new AppError('Admin accounts cannot be registered publicly', 403);
  }

  const existingUser = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { phone }],
  });

  if (existingUser) {
    throw new AppError('Email or phone number is already registered', 409);
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
  });

  sendAuthResponse(user, 201, response);
});

export const login = asyncHandler(async (request, response) => {
  const { email, password, role } = request.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403);
  }

  if (role && user.role !== role) {
    throw new AppError(
      `This account is registered as ${user.role}. Choose that login role and try again.`,
      401,
    );
  }

  sendAuthResponse(user, 200, response);
});

export const getMe = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    user: request.user,
  });
});

