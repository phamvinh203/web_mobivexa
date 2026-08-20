import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import AccountLayout from '../../components/Account/AccountLayout'
import { validateEmail, validateFullName } from '../../utils/validators'
import { BRAND } from '../../config/brand'

interface ProfileFormValues {
  fullName: string
  email: string
  phone: string
  address: string
}

const MOCK_USER: ProfileFormValues = {
  fullName: 'Nguyễn Văn An',
  email: 'nguyenvanan@gmail.com',
  phone: '0912345678',
  address: '123 Nguyễn Văn Linh, Q.7, TP.HCM',
}

export default function ProfilePage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({ defaultValues: MOCK_USER })

  const onSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    toast.success('Đã cập nhật thông tin tài khoản')
  }

  return (
    <AccountLayout>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Avatar sx={{ width: 72, height: 72, bgcolor: BRAND.teal, fontSize: 28, fontWeight: 700 }}>
          {MOCK_USER.fullName.charAt(0)}
        </Avatar>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18 }}>{MOCK_USER.fullName}</Typography>
          <Typography sx={{ color: 'text.secondary' }}>{MOCK_USER.email}</Typography>
        </Box>
      </Box>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5, maxWidth: 600 }}
      >
        <TextField
          label="Họ và tên"
          fullWidth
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
        <TextField
          label="Số điện thoại"
          fullWidth
          {...register('phone', {
            required: 'Vui lòng nhập số điện thoại',
            pattern: { value: /^0\d{9}$/, message: 'Số điện thoại không hợp lệ' },
          })}
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message}
        />
        <TextField label="Địa chỉ" fullWidth {...register('address')} />

        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999, px: 4 }}>
            Lưu thay đổi
          </Button>
        </Box>
      </Box>
    </AccountLayout>
  )
}
