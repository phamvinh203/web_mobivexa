import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'

/**
 * Cổng đăng nhập cho các hành động cần tài khoản (thêm giỏ, bấm hữu ích...).
 *
 * Gom về một chỗ vì hợp đồng `state.from` chỉ có DUY NHẤT LoginPage đọc, mà
 * trước đó được dựng ở 4 nơi. Đổi hợp đồng (đổi tên field, chuyển sang query
 * param) mà sót một chỗ thì lỗi im lặng: đăng nhập xong rơi về '/' thay vì quay
 * lại trang cũ.
 *
 * Dùng useLocation thay vì window.location để còn đúng nếu router có basename.
 */
export function useRequireAuth() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  /** Trả về true nếu được phép đi tiếp; false thì đã điều hướng sang /login. */
  return function requireAuth(message: string): boolean {
    if (isAuthenticated) return true

    toast.info(message)
    navigate('/login', { state: { from: location.pathname + location.search } })
    return false
  }
}
