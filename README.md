# FoodExpress

FoodExpress is a complete MERN food delivery application with separate customer,
restaurant owner, delivery partner, and admin experiences.

## Features

- JWT authentication with customer, restaurant, delivery, and admin roles
- Restaurant profiles, approval workflow, food menu, images, and availability
- Customer restaurant search, cuisine filters, food search, menu details, and cart
- Delivery address management, checkout, COD, and Razorpay online payments
- Backend order totals, food price snapshots, status history, and order history
- Restaurant order acceptance, preparation, rejection, and ready-for-pickup flow
- Admin delivery assignment, partner pickup/delivery flow, history, and earnings
- Admin analytics, account management, restaurant approvals, and coupon management
- REST-based order tracking UI and delivered-order ratings/reviews
- Responsive Tailwind CSS interface with loading, error, and empty states

## Technology

Frontend: React, Vite, JavaScript/JSX, Tailwind CSS, Redux Toolkit, Axios,
React Router, and Lucide React.

Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Express Validator,
and Multer.

## Folder structure

```text
FoodExpress/
├── client/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── routes/
│       ├── services/
│       └── styles/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── uploads/
│   └── utils/
├── .gitignore
└── README.md
```

## Local setup

### 1. Install dependencies

```powershell
cd client
npm install

cd ../server
npm install
```

### 2. Configure the backend

Copy `server/.env.example` to `server/.env`.

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/foodexpress
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=FoodExpress Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PHONE=9999999999
ADMIN_PASSWORD=replace-with-a-long-random-password
```

Start MongoDB locally or use a MongoDB Atlas connection string.

### 3. Configure the frontend

Copy `client/.env.example` to `client/.env`.

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SERVER_URL=http://localhost:5000
```

### 4. Create the admin account

From the `server` directory:

```powershell
npm run create-admin
```

The script reads the admin values from `server/.env`.

### 5. Optional: seed demo data

The demo seed script adds example records for all eight database models and
refreshes only records with the fixed FoodExpress demo IDs or demo email/code
values.

```powershell
cd server
npm run seed-demo
```

Demo login credentials:

- Customer: `customer@foodexpress.demo` / `Demo1234`
- Restaurant owner: `owner@foodexpress.demo` / `Demo1234`
- Delivery partner: `delivery@foodexpress.demo` / `Demo1234`
- Admin: `admin@foodexpress.demo` / `Demo1234`

The frontend auth, restaurant, food, address, coupon, review, and search forms
also start with demo values for quick project demonstrations.

### 6. Start the application

Terminal 1:

```powershell
cd server
npm run dev
```

Terminal 2:

```powershell
cd client
npm run dev
```

Frontend: `http://localhost:5173`

Backend health check: `http://localhost:5000/api/v1/health`

## Main API groups

- `/api/v1/auth`
- `/api/v1/restaurants`
- `/api/v1/foods`
- `/api/v1/cart`
- `/api/v1/users/me/addresses`
- `/api/v1/orders`
- `/api/v1/restaurant-orders`
- `/api/v1/delivery`
- `/api/v1/admin`
- `/api/v1/admin/coupons`
- `/api/v1/reviews`

All protected APIs expect:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Payment behavior

COD keeps the existing checkout flow. Online payment methods use Razorpay
Standard Web Checkout. The backend calculates the amount, creates the Razorpay
order, verifies the checkout signature, and accepts signed `order.paid` webhook
events. Unpaid online orders are not sent to restaurant or delivery flows.

Set these backend environment variables for Razorpay test mode:

```env
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
```

Configure a Razorpay webhook to call
`https://<backend-host>/api/v1/payments/webhook` and subscribe to `order.paid`.
Use the same webhook secret in the Razorpay dashboard and `RAZORPAY_WEBHOOK_SECRET`.

## Tracking behavior

The tracking page retrieves the current order status using REST APIs. It includes
a static map-style route preview and explicitly does not claim real-time GPS or
live location tracking.

## Production deployment

### Backend

- Deploy `server/` to Render, Railway, or another Node.js host.
- Set `PORT`, `FRONTEND_URL`, `MONGO_URI`, `JWT_SECRET`, and
  `JWT_EXPIRES_IN`.
- Use MongoDB Atlas for production.
- Persist the `server/uploads` directory with a volume or move uploads to object
  storage before large-scale deployment.

### Frontend

- Run `npm run build` in `client/`.
- Deploy the generated `client/dist` directory to Vercel, Netlify, or another
  static host.
- Set `VITE_API_URL` to the production backend API URL.
- Set `VITE_SERVER_URL` to the production backend origin for uploaded images.

## Future upgrades

Payment refunds, Socket.IO notifications, and real-time GPS tracking are not
implemented.

