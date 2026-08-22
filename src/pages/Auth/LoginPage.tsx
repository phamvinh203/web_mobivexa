import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Link from '@mui/material/Link'
import AuthCard from '../../components/Auth/AuthCard'
import PasswordField from '../../components/Auth/PasswordField'
import { login } from '../../services/Auth/AuthService'
import { useAuth } from '../../context/AuthContext'
import { toastApiError } from '../../utils/apiError'
import { validateEmail, validateLoginPassword } from '../../utils/validators'

interface LoginFormValues {
  email: string
  password: string
  remember: boolean
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  // ProtectedRoute nhét đường dẫn cũ vào state.from -> đăng nhập xong quay lại đúng chỗ
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ defaultValues: { email: '', password: '', remember: true } })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const data = await login({ email: values.email, password: values.password })
      // remember quyết định lưu localStorage (giữ phiên) hay sessionStorage (mất khi đóng tab)
      signIn(data, values.remember)
      toast.success(data.message)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      // 401 sai email/mật khẩu, 403 tài khoản bị khoá, 429 quá 10 lần trong 15 phút
      toastApiError(err, 'Đăng nhập thất bại')
    }
  }

  return (
    <AuthCard
      title="Đăng nhập"
      subtitle="Chào mừng bạn quay lại Mobivexa"
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link component={RouterLink} to="/register" underline="hover" sx={{ fontWeight: 700 }}>
            Đăng ký ngay
          </Link>
        </>
      }
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="Email"
          fullWidth
          autoFocus
          {...register('email', { validate: (v) => validateEmail(v) ?? true })}
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />
        <PasswordField
          label="Mật khẩu"
          fullWidth
          {...register('password', { validate: (v) => validateLoginPassword(v) ?? true })}
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: -1 }}>
          <FormControlLabel
            control={<Checkbox size="small" defaultChecked {...register('remember')} />}
            label="Ghi nhớ đăng nhập"
          />
          <Link component={RouterLink} to="/forgot-password" underline="hover" variant="body2" sx={{ fontWeight: 600 }}>
            Quên mật khẩu?
          </Link>
        </Box>

        <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999 }}>
          Đăng nhập
        </Button>
      </Box>
    </AuthCard>
  )
}
