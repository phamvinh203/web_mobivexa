import { useNavigate, Link as RouterLink } from 'react-router-dom'
import Link from '@mui/material/Link'
import AuthCard from '../../components/Auth/AuthCard'
import ForgotPasswordForm from '../../components/Auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const handleSubmit = async (email: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    navigate('/verify-otp', { state: { email, context: 'reset-password' } })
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
