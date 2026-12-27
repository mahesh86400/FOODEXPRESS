import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

function validate(request, response, next) {
  const result = validationResult(request);

  if (!result.isEmpty()) {
    const message = result
      .array()
      .map((error) => error.msg)
      .join(', ');
    throw new AppError(message, 400);
  }

  next();
}

export default validate;

