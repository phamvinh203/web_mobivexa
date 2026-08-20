import { useNavigate, Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Link from '@mui/material/Link'
import AuthCard from '../../components/Auth/AuthCard'
import ForgotPasswordForm from '../../components/Auth/ForgotPasswordForm'
import { forgotPassword } from '../../services/Auth/AuthService'
import { toastApiError } from '../../utils/apiError'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const handleSubmit = async (email: string) => {
    try {
      // BE luôn trả 200 kể cả email không tồn tại nên cứ đi tiếp sang bước nhập OTP
      const { message } = await forgotPassword({ email })
      toast.success(message)
      navigate('/verify-otp', { state: { email } })
    } catch (err) {
      toastApiError(err, 'Không gửi được mã OTP, vui lòng thử lại')
    }
  }

  return (
    <AuthCard
      title="Quên mật khẩu"
      subtitle="Nhập email để nhận mã xác minh đặt lại mật khẩu"
      footer={
        <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
          Quay lại đăng nhập
        </Link>
      }
    >
      <ForgotPasswordForm onSubmit={handleSubmit} />
    </AuthCard>
  )
}
