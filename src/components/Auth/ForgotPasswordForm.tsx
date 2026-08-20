import { useForm } from 'react-hook-form'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import { validateEmail } from '../../utils/validators'

interface ForgotPasswordFormValues {
  email: string
}

interface ForgotPasswordFormProps {
  onSubmit: (email: string) => void | Promise<void>
}

export default function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({ defaultValues: { email: '' } })

  const submit = async (data: ForgotPasswordFormValues) => {
    await onSubmit(data.email)
  }

  return (
    <Box component="form" onSubmit={handleSubmit(submit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <TextField
        label="Email"
        fullWidth
        autoFocus
        {...register('email', { validate: (v) => validateEmail(v) ?? true })}
        error={Boolean(errors.email)}
        helperText={errors.email?.message}
      />
      <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999 }}>
        Gửi mã xác minh
      </Button>
    </Box>
  )
}
