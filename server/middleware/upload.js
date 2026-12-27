import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import AppError from '../utils/AppError.js';

const restaurantUploadDirectory = fileURLToPath(
  new URL('../uploads/restaurants', import.meta.url),
);
const foodUploadDirectory = fileURLToPath(
  new URL('../uploads/foods', import.meta.url),
);
fs.mkdirSync(restaurantUploadDirectory, { recursive: true });
fs.mkdirSync(foodUploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination(request, file, callback) {
    callback(null, restaurantUploadDirectory);
  },
  filename(request, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `restaurant-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    callback(null, uniqueName);
  },
});

const fileFilter = (request, file, callback) => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    callback(new AppError('Only JPG, PNG, and WebP images are allowed', 400));
    return;
  }

  callback(null, true);
};

export const uploadRestaurantImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single('image');

export const uploadFoodImage = multer({
  storage: multer.diskStorage({
    destination(request, file, callback) {
      callback(null, foodUploadDirectory);
    },
    filename(request, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase();
      const uniqueName = `food-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
      callback(null, uniqueName);
    },
  }),
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single('image');

