/**
 * Auth API — map 1-1 với be_mobivexa/src/routes/auth.route.ts
 *
 *   register        POST /auth/register          201   authLimiter
 *   login           POST /auth/login             200   authLimiter
 *   forgotPassword  POST /auth/forgot-password   200   authLimiter
 *   resetPassword   POST /auth/reset-password    200   authLimiter
 *   logout          POST /auth/logout            200   không giới hạn
 *
 * authLimiter = 10 request / 15 phút / IP, vượt thì BE trả 429 kèm message.
 *
 * POST /auth/refresh cố tình KHÔNG có ở đây: interceptor trong axiosInstance đã
 * tự gọi và ghi lại token. Thêm một bản sao ở tầng service thì mỗi lần hợp đồng
 * refresh đổi sẽ phải sửa 2 chỗ, mà bản chạy thật lại là bản trong interceptor.
 *
 * Mỗi hàm nhận đúng MỘT tham số payload để cắm thẳng vào TanStack Query:
 *   const { mutateAsync } = useMutation({ mutationFn: login })
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  RegisterPayload,
  RegisterResponse,
  LoginPayload,
  LoginResponse,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
  ResetPasswordResponse,
  LogoutPayload,
  LogoutResponse,
} from './AuthTypes'

/**
 * Đăng ký tài khoản mới. Role gán mặc định CUSTOMER.
 * Response KHÔNG có token — muốn tự đăng nhập thì gọi login() nối tiếp.
 * Lỗi 409 nếu email đã tồn tại.
 */
export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  const { data } = await axiosInstance.post<RegisterResponse>('/auth/register', payload)
  return data
}

/**
 * Đăng nhập. Đừng tự lưu token — gọi signIn(data, remember) của useAuth() để
 * vừa ghi storage vừa cập nhật state cho Header.
 * Lỗi 401 nếu sai email/mật khẩu, 403 nếu tài khoản bị khoá (isActive = false).
 */
export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await axiosInstance.post<LoginResponse>('/auth/login', payload)
  return data
}

/**
 * Gửi OTP 6 số về email, hạn 15 phút. Nút "Gửi lại mã" cũng gọi hàm này.
 * Luôn resolve kể cả email không tồn tại — đừng dùng kết quả để đoán email có thật.
 */
export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<ForgotPasswordResponse> {
  const { data } = await axiosInstance.post<ForgotPasswordResponse>('/auth/forgot-password', payload)
  return data
}

/**
 * Đặt lại mật khẩu bằng OTP. Thành công thì BE revoke toàn bộ refresh token cũ
 * của user, nên phải gọi signOut() của useAuth() và bắt đăng nhập lại.
 * Lỗi 400 nếu OTP sai hoặc đã quá 15 phút.
 */
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<ResetPasswordResponse> {
  const { data } = await axiosInstance.post<ResetPasswordResponse>('/auth/reset-password', payload)
  return data
}

/**
 * Revoke refresh token hiện tại ở BE. Thường không gọi trực tiếp — signOut()
 * của useAuth() đã bọc sẵn (dọn storage trước, revoke chạy nền).
 */
export async function logout(payload: LogoutPayload): Promise<LogoutResponse> {
  const { data } = await axiosInstance.post<LogoutResponse>('/auth/logout', payload)
  return data
}
