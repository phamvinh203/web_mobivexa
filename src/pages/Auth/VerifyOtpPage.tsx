import { useNavigate, useLocation, Navigate, Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Link from '@mui/material/Link'
import AuthCard from '../../components/Auth/AuthCard'
import VerifyOtpForm from '../../components/Auth/VerifyOtpForm'
import { forgotPassword } from '../../services/Auth/AuthService'
import { toastApiError } from '../../utils/apiError'

interface VerifyOtpState {
  email: string
}

export default function VerifyOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as VerifyOtpState | null

  if (!state?.email) {
    return <Navigate to="/forgot-password" replace />
  }

  // BE không có endpoint verify OTP riêng — mã chỉ được đối chiếu ở bước
  // reset-password. Trang này chỉ kiểm tra định dạng 6 số rồi chuyển tiếp otp.
  const handleSubmit = (otp: string) => {
    navigate('/reset-password', { state: { email: state.email, otp } })
  }

  const handleResend = async () => {
    try {
      const { message } = await forgotPassword({ email: state.email })
      toast.success(message)
    } catch (err) {
      toastApiError(err, 'Không gửi lại được mã OTP')
    }
  }

  return (
    <AuthCard
      title="Xác minh OTP"
      footer={
        <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
          Quay lại đăng nhập
        </Link>
      }
    >
      <VerifyOtpForm email={state.email} onSubmit={handleSubmit} onResend={handleResend} />
    </AuthCard>
  )
}
