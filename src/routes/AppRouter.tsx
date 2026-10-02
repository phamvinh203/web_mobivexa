import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from '../components/common/Layout'
import ScrollToTop from '../components/common/ScrollToTop'
import ProtectedRoute from './ProtectedRoute'
import Loading from '../components/common/Loading'
import { COMPARE_PATH } from '../context/CompareContext'

// Mỗi trang một chunk, chỉ được tải khi người dùng mở tới route tương ứng;
// trong lúc chờ chunk, <Suspense> bên dưới hiển thị màn Loading của brand
const HomePage = lazy(() => import('../pages/Home/HomePage'))
const ProductListPage = lazy(() => import('../pages/Product/ProductListPage'))
const ProductDetailPage = lazy(() => import('../pages/Product/ProductDetailPage'))
const ComparePage = lazy(() => import('../pages/Compare/ComparePage'))
const CartPage = lazy(() => import('../pages/Cart/CartPage'))
const CheckoutPage = lazy(() => import('../pages/Checkout/CheckoutPage'))
const OrderSuccessPage = lazy(() => import('../pages/Checkout/OrderSuccessPage'))
const PaymentPage = lazy(() => import('../pages/Checkout/PaymentPage'))
const ProfilePage = lazy(() => import('../pages/Account/ProfilePage'))
const AddressPage = lazy(() => import('../pages/Account/AddressPage'))
const ChangePasswordPage = lazy(() => import('../pages/Account/ChangePasswordPage'))
const MyReviewsPage = lazy(() => import('../pages/Account/MyReviewsPage'))
const FavoritePage = lazy(() => import('../pages/Account/FavoritePage'))
const VoucherPage = lazy(() => import('../pages/Account/VoucherPage'))
const OrderHistoryPage = lazy(() => import('../pages/Account/OrderHistoryPage'))
const OrderDetailPage = lazy(() => import('../pages/Account/OrderDetailPage'))
const AboutPage = lazy(() => import('../pages/About/AboutPage'))
const ContactPage = lazy(() => import('../pages/Contact/ContactPage'))
const BlogListPage = lazy(() => import('../pages/Blog/BlogListPage'))
const BlogDetailPage = lazy(() => import('../pages/Blog/BlogDetailPage'))
const BlogCategoryPage = lazy(() => import('../pages/Blog/BlogCategoryPage'))
const BlogTagPage = lazy(() => import('../pages/Blog/BlogTagPage'))
const BlogPreviewPage = lazy(() => import('../pages/Blog/BlogPreviewPage'))
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'))
const LoginPage = lazy(() => import('../pages/Auth/LoginPage'))
const RegisterPage = lazy(() => import('../pages/Auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/Auth/ForgotPasswordPage'))
const VerifyOtpPage = lazy(() => import('../pages/Auth/VerifyOtpPage'))
const ResetPasswordPage = lazy(() => import('../pages/Auth/ResetPasswordPage'))

export default function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<Loading fullScreen />}>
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
      </Suspense>
    </>
  )
}
