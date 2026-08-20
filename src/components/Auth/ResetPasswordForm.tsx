import { useForm } from 'react-hook-form'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import PasswordField from './PasswordField'
import { validateConfirmPassword, validatePassword } from '../../utils/validators'

interface ResetPasswordFormValues {
  password: string
  confirmPassword: string
}

interface ResetPasswordFormProps {
  onSubmit: (password: string) => void | Promise<void>
}

export default function ResetPasswordForm({ onSubmit }: ResetPasswordFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({ defaultValues: { password: '', confirmPassword: '' } })

  const password = watch('password')

  const submit = async (data: ResetPasswordFormValues) => {
    await onSubmit(data.password)
  }

  return (
    <Box component="form" onSubmit={handleSubmit(submit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <PasswordField
        label="Mật khẩu mới"
        fullWidth
        autoFocus
        {...register('password', { validate: (v) => validatePassword(v) ?? true })}
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
      />
      <PasswordField
        label="Nhập lại mật khẩu mới"
        fullWidth
        {...register('confirmPassword', { validate: (v) => validateConfirmPassword(password, v) ?? true })}
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword?.message}
      />

      <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999 }}>
        Đặt lại mật khẩu
      </Button>
    </Box>
  )
}
