import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import PasswordField from '../Auth/PasswordField'
import { changePassword } from '../../services/User/UserService'
import { toastApiError } from '../../utils/apiError'
import { validateConfirmPassword, validateLoginPassword, validatePassword } from '../../utils/validators'

interface ChangePasswordFormValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

const EMPTY: ChangePasswordFormValues = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({ defaultValues: EMPTY })

  const newPassword = watch('newPassword')

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (result) => {
      toast.success(result.message)
      // BE không revoke refresh token khi đổi mật khẩu -> phiên hiện tại vẫn dùng
      // được, chỉ cần dọn form chứ không phải bắt đăng nhập lại
      reset(EMPTY)
    },
    // 400 nếu mật khẩu hiện tại sai, hoặc mật khẩu mới trùng mật khẩu cũ
    onError: (err) => toastApiError(err, 'Đổi mật khẩu thất bại'),
  })

  const onSubmit = (values: ChangePasswordFormValues) => {
    mutation.mutate({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{ display: 'grid', gap: 2.5, maxWidth: 600 }}
    >
      {/* Không kiểm độ dài mật khẩu hiện tại: tài khoản cũ có thể ngắn hơn 8 ký tự */}
      <PasswordField
        label="Mật khẩu hiện tại"
        fullWidth
        {...register('currentPassword', { validate: (v) => validateLoginPassword(v) ?? true })}
        error={Boolean(errors.currentPassword)}
        helperText={errors.currentPassword?.message}
      />
      <PasswordField
        label="Mật khẩu mới"
        fullWidth
        {...register('newPassword', { validate: (v) => validatePassword(v) ?? true })}
        error={Boolean(errors.newPassword)}
        helperText={errors.newPassword?.message}
      />
      <PasswordField
        label="Nhập lại mật khẩu mới"
        fullWidth
        {...register('confirmPassword', {
          validate: (v) => validateConfirmPassword(newPassword, v) ?? true,
        })}
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword?.message}
      />

      <Box>
        <Button
          type="submit"
          variant="contained"
          size="large"
          loading={mutation.isPending}
          sx={{ borderRadius: 999, px: 4 }}
        >
          Đổi mật khẩu
        </Button>
      </Box>
    </Box>
  )
}
