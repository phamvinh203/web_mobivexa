import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthCard from '../../components/Auth/AuthCard'
import ResetPasswordForm from '../../components/Auth/ResetPasswordForm'
import { resetPassword } from '../../services/Auth/AuthService'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorStatus, toastApiError } from '../../utils/apiError'

interface ResetPasswordState {
  email: string
  otp: string
}

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signOut } = useAuth()
  const state = location.state as ResetPasswordState | null

  // Thiếu otp thì không gọi được API -> đá về đầu luồng
  if (!state?.email || !state?.otp) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async (password: string) => {
    try {
      const { message } = await resetPassword({ otp: state.otp, newPassword: password })
      // BE đã revoke toàn bộ refresh token của user -> phiên cũ trên máy này hết
      // hiệu lực, phải dọn để Header không còn hiện tài khoản vừa bị đăng xuất
      signOut()
      toast.success(message)
      navigate('/login', { replace: true })
    } catch (err) {
      toastApiError(err, 'Đặt lại mật khẩu thất bại')
      // 400 = OTP sai hoặc quá 15 phút. Vì OTP nhập ở trang trước nên phải quay
      // lại đó, không thì người dùng kẹt ở đây mà không sửa được mã.
      if (getApiErrorStatus(err) === 400) {
        navigate('/verify-otp', { state: { email: state.email }, replace: true })
      }
    }
  }

  return (
    <AuthCard title="Đặt lại mật khẩu" subtitle={`Tạo mật khẩu mới cho ${state.email}`}>
      <ResetPasswordForm onSubmit={handleSubmit} />
    </AuthCard>
  )
}
