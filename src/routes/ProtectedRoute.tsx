import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Bọc các route yêu cầu đăng nhập. Dùng như một layout route:
 *
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/tai-khoan" element={<ProfilePage />} />
 *   </Route>
 *
 * Chỉ chặn ở tầng điều hướng — token hết hạn giữa chừng vẫn do interceptor
 * trong axiosInstance xử lý (refresh, hỏng thì đá về /login).
 */
export default function ProtectedRoute() {
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    // Nhớ trang đang muốn vào để đăng nhập xong quay lại đúng chỗ
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }

  return <Outlet />
}
