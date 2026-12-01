import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import AdminLayout from './components/layout/AdminLayout';
import OfflineBanner from './components/OfflineBanner';

import Home from './pages/Home';
// Tối ưu v4: tách mã theo route (code splitting) — trang chủ tải ngay, các trang khác tải khi cần
const Collection = lazy(() => import('./pages/Collection'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const About = lazy(() => import('./pages/About'));
const Feedback = lazy(() => import('./pages/Feedback'));
const BlogList = lazy(() => import('./pages/BlogList'));
const BlogArticle = lazy(() => import('./pages/BlogArticle'));
const Checkout = lazy(() => import('./pages/Checkout'));
const PaymentResult = lazy(() => import('./pages/PaymentResult'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Profile = lazy(() => import('./pages/Profile'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));

// Admin Pages
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const ManageCustomers = lazy(() => import('./pages/admin/ManageCustomers'));
const ManageFittingSessions = lazy(() => import('./pages/admin/ManageFittingSessions'));
const ManageTailoringOrders = lazy(() => import('./pages/admin/ManageTailoringOrders'));
const ManageReturns = lazy(() => import('./pages/admin/ManageReturns'));
const ManagePayments = lazy(() => import('./pages/admin/ManagePayments'));
const ManageCategories = lazy(() => import('./pages/admin/ManageCategories'));
const ActivityLog = lazy(() => import('./pages/admin/ActivityLog'));
const Leaderboard = lazy(() => import('./pages/admin/Leaderboard'));


// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Khung chờ khi tải mã của một trang (giữ chiều cao để không giật bố cục)
const PageFallback = () => (
  <div role="status" aria-live="polite" className="min-h-[60vh] flex items-center justify-center text-sm text-charcoal/70">
    Đang tải…
  </div>
);

const App = () => {
  return (
    <CartProvider>
      <OfflineBanner />
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Standalone routes (No Header/Footer) */}
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Admin Protected Routes */}
            <Route path="/admin/*" element={
              <AdminRoute>
                <AdminLayout>
                  <Routes>
                    <Route index                    element={<AdminOverview />} />
                    <Route path="dashboard"         element={<AdminOverview />} />
                    <Route path="products"           element={<ManageProducts />} />
                    <Route path="orders"             element={<ManageOrders />} />
                    <Route path="users"              element={<ManageCustomers />} />
                    <Route path="fitting-sessions"  element={<ManageFittingSessions />} />
                    <Route path="tailoring-orders"  element={<ManageTailoringOrders />} />
                    <Route path="returns"            element={<ManageReturns />} />
                    <Route path="payments"           element={<ManagePayments />} />
                    <Route path="categories"         element={<ManageCategories />} />
                    <Route path="activity-log"       element={<ActivityLog />} />
                    <Route path="leaderboard"        element={<Leaderboard />} />
                  </Routes>
                </AdminLayout>
              </AdminRoute>
            } />

            {/* Main Application Routes with Layout */}
            <Route path="*" element={
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />

                  {/* Collections */}
                  <Route path="/collections/:slug" element={<Collection />} />
                  <Route path="/collections/all" element={<Collection />} />

                  {/* Product detail */}
                  <Route path="/products/:id" element={<ProductDetail />} />

                  {/* Feedback */}
                  <Route path="/pages/feedback" element={<Feedback />} />

                  {/* Blog */}
                  <Route path="/blogs/news" element={<BlogList />} />
                  <Route path="/blogs/news/:slug" element={<BlogArticle />} />

                  {/* Static pages */}
                  <Route path="/pages/about" element={<About />} />
                  <Route path="/pages/contact" element={<About />} />

                  {/* Checkout & Payment */}
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/payment-result" element={<PaymentResult />} />

                  {/* Cart */}
                  <Route path="/cart" element={<Cart />} />

                  {/* Protected routes */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />

                  {/* Order history */}
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute>
                        <OrderHistory />
                      </ProtectedRoute>
                    }
                  />
                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            } />
      </Routes>
      </Suspense>
    </CartProvider>
  );
};

export default App;
