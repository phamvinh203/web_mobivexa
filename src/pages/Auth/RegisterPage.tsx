import { useNavigate, Link as RouterLink } from 'react-router-dom'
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
// đặt alias vì `register` đã bị useForm dùng mất tên
import { register as registerAccount } from '../../services/Auth/AuthService'
import { toastApiError } from '../../utils/apiError'
import { validateConfirmPassword, validateEmail, validateFullName, validatePassword } from '../../utils/validators'

interface RegisterFormValues {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  agreeTerms: boolean
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', agreeTerms: false },
  })

  const password = watch('password')

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      // confirmPassword và agreeTerms chỉ để validate ở FE, BE không nhận
      const data = await registerAccount({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
      // BE không trả token khi đăng ký nên không tự đăng nhập được, phải qua /login
      toast.success(`${data.message}! Vui lòng đăng nhập.`)
      navigate('/login', { replace: true })
    } catch (err) {
      // 409 email đã tồn tại, 429 quá 10 lần trong 15 phút
      toastApiError(err, 'Đăng ký thất bại')
    }
  }

  return (
    <AuthCard
      title="Tạo tài khoản"
      subtitle="Đăng ký để mua sắm nhanh hơn tại Mobivexa"
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
            Đăng nhập
          </Link>
        </>
      }
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="Họ và tên"
          fullWidth
          autoFocus
          {...register('fullName', { validate: (v) => validateFullName(v) ?? true })}
          error={Boolean(errors.fullName)}
          helperText={errors.fullName?.message}
        />
        <TextField
          label="Email"
          fullWidth
          {...register('email', { validate: (v) => validateEmail(v) ?? true })}
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />
        <PasswordField
          label="Mật khẩu"
          fullWidth
          {...register('password', { validate: (v) => validatePassword(v) ?? true })}
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
        />
        <PasswordField
          label="Nhập lại mật khẩu"
          fullWidth
          {...register('confirmPassword', {
            validate: (v) => validateConfirmPassword(password, v) ?? true,
          })}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword?.message}
        />

        <FormControlLabel
          control={<Checkbox size="small" {...register('agreeTerms', { required: true })} />}
          label="Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật"
        />
        {errors.agreeTerms && (
          <Box sx={{ color: 'error.main', fontSize: 13, mt: -2 }}>Vui lòng đồng ý với điều khoản để tiếp tục</Box>
        )}

        <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999 }}>
          Đăng ký
        </Button>
      </Box>
    </AuthCard>
  )
}
