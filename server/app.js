import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import foodRoutes from './routes/foodRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import restaurantOrderRoutes from './routes/restaurantOrderRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { handleRazorpayWebhook } from './controllers/orderController.js';

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
  }),
);
app.post(
  '/api/v1/payments/webhook',
  express.raw({ type: 'application/json' }),
  handleRazorpayWebhook,
);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
const uploadsDirectory = fileURLToPath(new URL('./uploads', import.meta.url));
app.use('/uploads', express.static(path.resolve(uploadsDirectory)));

app.get('/api/v1/health', (request, response) => {
  response.status(200).json({
    success: true,
    message: 'FoodExpress API is running',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/restaurants', restaurantRoutes);
app.use('/api/v1/foods', foodRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/users/me/addresses', addressRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/restaurant-orders', restaurantOrderRoutes);
app.use('/api/v1/delivery', deliveryRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/admin/coupons', couponRoutes);
app.use('/api/v1/reviews', reviewRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

