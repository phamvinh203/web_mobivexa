import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthCard from '../../components/Auth/AuthCard'
import ResetPasswordForm from '../../components/Auth/ResetPasswordForm'

interface ResetPasswordState {
  email: string
}

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as ResetPasswordState | null

  if (!state?.email) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại.')
    navigate('/login')
  }

  return (
    <AuthCard title="Đặt lại mật khẩu" subtitle={`Tạo mật khẩu mới cho ${state.email}`}>
      <ResetPasswordForm onSubmit={handleSubmit} />
    </AuthCard>
  )
}
