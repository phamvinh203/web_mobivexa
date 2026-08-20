import { Routes, Route } from 'react-router-dom'
import Layout from '../components/common/Layout'
import ProtectedRoute from './ProtectedRoute'
import HomePage from '../pages/Home/HomePage'
import ProductListPage from '../pages/Product/ProductListPage'
import ProductDetailPage from '../pages/Product/ProductDetailPage'
import CartPage from '../pages/Cart/CartPage'
import CheckoutPage from '../pages/Checkout/CheckoutPage'
import OrderSuccessPage from '../pages/Checkout/OrderSuccessPage'
import ProfilePage from '../pages/Account/ProfilePage'
import AddressPage from '../pages/Account/AddressPage'
import ChangePasswordPage from '../pages/Account/ChangePasswordPage'
import OrderHistoryPage from '../pages/Account/OrderHistoryPage'
import OrderDetailPage from '../pages/Account/OrderDetailPage'
import AboutPage from '../pages/About/AboutPage'
import ContactPage from '../pages/Contact/ContactPage'
import BlogListPage from '../pages/Blog/BlogListPage'
import BlogDetailPage from '../pages/Blog/BlogDetailPage'
import NotFoundPage from '../pages/NotFound/NotFoundPage'
import LoginPage from '../pages/Auth/LoginPage'
import RegisterPage from '../pages/Auth/RegisterPage'
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage'
import VerifyOtpPage from '../pages/Auth/VerifyOtpPage'
import ResetPasswordPage from '../pages/Auth/ResetPasswordPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/san-pham" element={<ProductListPage />} />
        <Route path="/san-pham/:productId" element={<ProductDetailPage />} />
        <Route path="/danh-muc/:categoryId" element={<ProductListPage />} />
        {/* Giỏ hàng để công khai: khách vãng lai vẫn xem được, chặn ở bước thanh toán */}
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="/gioi-thieu" element={<AboutPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
        <Route path="/tin-tuc" element={<BlogListPage />} />
        <Route path="/tin-tuc/:slug" element={<BlogDetailPage />} />

        {/* Cần đăng nhập — mọi API phía sau đều đi qua middleware authenticate của BE */}
        <Route element={<ProtectedRoute />}>
          <Route path="/thanh-toan" element={<CheckoutPage />} />
          <Route path="/dat-hang-thanh-cong" element={<OrderSuccessPage />} />
          <Route path="/tai-khoan" element={<ProfilePage />} />
          <Route path="/tai-khoan/dia-chi" element={<AddressPage />} />
          <Route path="/tai-khoan/doi-mat-khau" element={<ChangePasswordPage />} />
          <Route path="/tai-khoan/don-hang" element={<OrderHistoryPage />} />
          <Route path="/tai-khoan/don-hang/:orderId" element={<OrderDetailPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
    </Routes>
  )
}
