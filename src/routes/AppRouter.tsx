import { Routes, Route } from 'react-router-dom'
import Layout from '../components/common/Layout'
import ProtectedRoute from './ProtectedRoute'
import HomePage from '../pages/Home/HomePage'
import ProductListPage from '../pages/Product/ProductListPage'
import ProductDetailPage from '../pages/Product/ProductDetailPage'
import ComparePage from '../pages/Compare/ComparePage'
import { COMPARE_PATH } from '../context/CompareContext'
import CartPage from '../pages/Cart/CartPage'
import CheckoutPage from '../pages/Checkout/CheckoutPage'
import OrderSuccessPage from '../pages/Checkout/OrderSuccessPage'
import PaymentPage from '../pages/Checkout/PaymentPage'
import ProfilePage from '../pages/Account/ProfilePage'
import AddressPage from '../pages/Account/AddressPage'
import ChangePasswordPage from '../pages/Account/ChangePasswordPage'
import MyReviewsPage from '../pages/Account/MyReviewsPage'
import FavoritePage from '../pages/Account/FavoritePage'
import VoucherPage from '../pages/Account/VoucherPage'
import OrderHistoryPage from '../pages/Account/OrderHistoryPage'
import OrderDetailPage from '../pages/Account/OrderDetailPage'
import AboutPage from '../pages/About/AboutPage'
import ContactPage from '../pages/Contact/ContactPage'
import BlogListPage from '../pages/Blog/BlogListPage'
import BlogDetailPage from '../pages/Blog/BlogDetailPage'
import BlogCategoryPage from '../pages/Blog/BlogCategoryPage'
import BlogTagPage from '../pages/Blog/BlogTagPage'
import BlogPreviewPage from '../pages/Blog/BlogPreviewPage'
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
        <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
        <Route path="/danh-muc/:categorySlug" element={<ProductListPage />} />
        <Route path={COMPARE_PATH} element={<ComparePage />} />
        <Route path="/gioi-thieu" element={<AboutPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
        <Route path="/tin-tuc" element={<BlogListPage />} />
        <Route path="/tin-tuc/danh-muc/:categorySlug" element={<BlogCategoryPage />} />
        <Route path="/tin-tuc/tag/:tagSlug" element={<BlogTagPage />} />
        <Route path="/tin-tuc/xem-truoc/:token" element={<BlogPreviewPage />} />
        <Route path="/tin-tuc/:slug" element={<BlogDetailPage />} />

        {/* Cần đăng nhập — mọi API phía sau đều đi qua middleware authenticate của BE */}
        <Route element={<ProtectedRoute />}>
          {/* Giỏ hàng giờ nằm ở server và gắn với tài khoản, không xem được khi chưa đăng nhập */}
          <Route path="/gio-hang" element={<CartPage />} />
          <Route path="/thanh-toan" element={<CheckoutPage />} />
          {/* Màn QR chuyển khoản sau khi đặt đơn BANK_TRANSFER */}
          <Route path="/thanh-toan/:orderId" element={<PaymentPage />} />
          <Route path="/dat-hang-thanh-cong" element={<OrderSuccessPage />} />
          <Route path="/tai-khoan" element={<ProfilePage />} />
          <Route path="/tai-khoan/dia-chi" element={<AddressPage />} />
          <Route path="/tai-khoan/doi-mat-khau" element={<ChangePasswordPage />} />
          <Route path="/tai-khoan/danh-gia" element={<MyReviewsPage />} />
          <Route path="/tai-khoan/yeu-thich" element={<FavoritePage />} />
          <Route path="/tai-khoan/vi-voucher" element={<VoucherPage />} />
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
