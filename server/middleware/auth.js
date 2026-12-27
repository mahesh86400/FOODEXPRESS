import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (request, response, next) => {
  let token;

  if (
    request.headers.authorization &&
    request.headers.authorization.startsWith('Bearer ')
  ) {
    token = request.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Please login to access this resource', 401);
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new AppError('Your session is invalid or expired', 401);
  }

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    throw new AppError('The user belonging to this token no longer exists', 401);
  }

  request.user = user;
  next();
});

export function allowRoles(...roles) {
  return function roleMiddleware(request, response, next) {
    if (!roles.includes(request.user.role)) {
      throw new AppError('You do not have permission to perform this action', 403);
    }

    next();
  };
}

