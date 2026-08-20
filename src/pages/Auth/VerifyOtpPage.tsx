import { useNavigate, useLocation, Navigate, Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Link from '@mui/material/Link'
import AuthCard from '../../components/Auth/AuthCard'
import VerifyOtpForm from '../../components/Auth/VerifyOtpForm'

interface VerifyOtpState {
  email: string
  context: 'reset-password'
}

export default function VerifyOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as VerifyOtpState | null

  if (!state?.email) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    navigate('/reset-password', { state: { email: state.email } })
  }

  const handleResend = () => {
    toast.info('Đã gửi lại mã OTP')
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
