import { useForm } from 'react-hook-form'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import { validateOtp } from '../../utils/validators'

interface VerifyOtpFormValues {
  otp: string
}

interface VerifyOtpFormProps {
  email?: string
  onSubmit: (otp: string) => void | Promise<void>
  onResend?: () => void
}

export default function VerifyOtpForm({ email, onSubmit, onResend }: VerifyOtpFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpFormValues>({ defaultValues: { otp: '' } })

  const submit = async (data: VerifyOtpFormValues) => {
    await onSubmit(data.otp)
  }

  return (
    <Box component="form" onSubmit={handleSubmit(submit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {email && (
        <Box sx={{ color: 'text.secondary', fontSize: 14, textAlign: 'center', mt: -1.5 }}>
          Mã xác minh đã được gửi tới <strong>{email}</strong>
        </Box>
      )}

      <TextField
        label="Mã OTP (6 chữ số)"
        fullWidth
        autoFocus
        slotProps={{ htmlInput: { maxLength: 6, inputMode: 'numeric' } }}
        {...register('otp', { validate: (v) => validateOtp(v) ?? true })}
        error={Boolean(errors.otp)}
        helperText={errors.otp?.message}
      />

      <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999 }}>
        Xác nhận
      </Button>

      {onResend && (
        <Link component="button" type="button" onClick={onResend} underline="hover" sx={{ textAlign: 'center', fontWeight: 600 }}>
          Gửi lại mã
        </Link>
      )}
    </Box>
  )
}
