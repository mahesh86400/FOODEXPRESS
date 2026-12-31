import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import SideMenu, { HIDDEN_SIDEBAR_PATHS } from './components/SideMenu';
import DashboardPage from './pages/DashboardPage';
import CustomerDashboardPage from './pages/customer/CustomerDashboardPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import DeliveryDashboardPage from './pages/delivery/DeliveryDashboardPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import HomePage from './pages/customer/HomePage';
import AddressesPage from './pages/customer/AddressesPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import ReviewPage from './pages/customer/ReviewPage';
import NotFoundPage from './pages/NotFoundPage';
import RestaurantDetailsPage from './pages/customer/RestaurantDetailsPage';
import RestaurantListPage from './pages/customer/RestaurantListPage';
import FoodDashboardPage from './pages/restaurant/FoodDashboardPage';
import RestaurantDashboardPage from './pages/restaurant/RestaurantDashboardPage';
import RestaurantOrdersPage from './pages/restaurant/RestaurantOrdersPage';
import MainLayout from './layouts/MainLayout';
import { getMe } from './redux/authSlice';

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { token, user } = useSelector((state) => state.auth);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const showSidebar = Boolean(
    user && !HIDDEN_SIDEBAR_PATHS.includes(location.pathname),
  );

  useEffect(() => {
    if (token) {
      dispatch(getMe());
    }
  }, [dispatch, token]);

  return (
    <>
      <SideMenu collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      <div className={showSidebar && !sidebarCollapsed ? 'lg:pl-64' : ''}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="restaurants" element={<RestaurantListPage />} />
          <Route path="restaurants/:id" element={<RestaurantDetailsPage />} />
          <Route
            path="customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="cart"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="addresses"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <AddressesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="checkout"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <OrderHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders/:id/tracking"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <OrderTrackingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders/:id/review"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <ReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="restaurant/dashboard"
            element={
              <ProtectedRoute allowedRoles={['restaurant']}>
                <RestaurantDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="restaurant/foods"
            element={
              <ProtectedRoute allowedRoles={['restaurant']}>
                <FoodDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="restaurant/orders"
            element={
              <ProtectedRoute allowedRoles={['restaurant']}>
                <RestaurantOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="delivery/dashboard"
            element={
              <ProtectedRoute allowedRoles={['delivery']}>
                <DeliveryDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Routes>
      </div>
    </>
  );
}

export default App;

