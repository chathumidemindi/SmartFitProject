import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import MenPage from './pages/Men';
import WomenPage from './pages/Women';
import UnisexPage from './pages/Unisex';
import CategoryProductsPage from './pages/CategoryProducts';
import CartPage from './pages/Cart';
import CheckoutPage from './pages/Checkout';
import PaymentPage from './pages/Payment';
import LoginPage from './pages/Login';
import OrdersPage from './pages/Orders';
import ProductPage from './pages/Product';
import OrderSuccessPage from './pages/OrderSuccess';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentCancelPage from './pages/PaymentCancelPage';
import TryOnPage from './pages/TryOn';
import BodyProfilePage from './pages/BodyProfile';
import RecommendationsPage from './pages/Recommendations';
import AdminLayout from './admin/AdminLayout';
import AdminRoute from './admin/AdminRoute';
import AdminLogin from './admin/pages/AdminLogin';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminCategories from './admin/pages/AdminCategories';
import AdminProducts from './admin/pages/AdminProducts';
import AdminOrders from './admin/pages/AdminOrders';
import AdminUsers from './admin/pages/AdminUsers';
import AdminTryOnRules from './admin/pages/AdminTryOnRules';
import AdminMedia from './admin/pages/AdminMedia';

import RegisterPage from './pages/Register';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="admin">
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="tryon-rules" element={<AdminTryOnRules />} />
            <Route path="media" element={<AdminMedia />} />
          </Route>
        </Route>
      </Route>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="women" element={<WomenPage />} />
        <Route path="women/:subcategory" element={<CategoryProductsPage gender="women" />} />
        <Route path="men" element={<MenPage />} />
        <Route path="men/:subcategory" element={<CategoryProductsPage gender="men" />} />
        <Route path="unisex" element={<UnisexPage />} />
        <Route path="unisex/:subcategory" element={<CategoryProductsPage gender="unisex" />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="try-on" element={<TryOnPage />} />
        <Route path="body-profile" element={<BodyProfilePage />} />
        <Route path="recommendations" element={<RecommendationsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="payment" element={<PaymentPage />} />
        <Route path="order-success" element={<OrderSuccessPage />} />
        <Route path="payment-success" element={<PaymentSuccessPage />} />
        <Route path="payment-cancel" element={<PaymentCancelPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
