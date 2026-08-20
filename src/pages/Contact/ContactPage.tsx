import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import { validateEmail, validateFullName } from '../../utils/validators'
import { BRAND } from '../../config/brand'

interface ContactFormValues {
  fullName: string
  email: string
  message: string
}

const CONTACT_INFO = [
  { icon: LocalPhoneRoundedIcon, title: 'Hotline', value: '1900 6789' },
  { icon: EmailRoundedIcon, title: 'Email', value: 'support@mobivexa.vn' },
  { icon: PlaceRoundedIcon, title: 'Địa chỉ', value: '123 Nguyễn Văn Linh, Q.7, TP.HCM' },
  { icon: AccessTimeRoundedIcon, title: 'Giờ làm việc', value: '8:00 - 21:00, tất cả các ngày trong tuần' },
]

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({ defaultValues: { fullName: '', email: '', message: '' } })

  const onSubmit = async (data: ContactFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    toast.success(`Cảm ơn ${data.fullName}, chúng tôi đã nhận được liên hệ của bạn!`)
    reset()
  }

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Liên hệ với chúng tôi
      </Typography>
      <Typography sx={{ color: 'text.secondary', textAlign: 'center', mt: 1, maxWidth: 560, mx: 'auto' }}>
        Có thắc mắc về sản phẩm hay đơn hàng? Gửi tin nhắn cho chúng tôi, đội ngũ Mobivexa sẽ phản hồi trong
        thời gian sớm nhất.
      </Typography>

      <Box sx={{ mt: { xs: 4, md: 6 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.4fr' }, gap: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {CONTACT_INFO.map(({ icon: Icon, title, value }) => (
            <Box
              key={title}
              sx={{ display: 'flex', gap: 2, p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  bgcolor: BRAND.paper,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon sx={{ color: BRAND.teal }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                  {value}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3, border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 2.5 }}
        >
          <TextField
            label="Họ tên"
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
            label="Nội dung"
            fullWidth
            multiline
            minRows={4}
            {...register('message', { required: 'Vui lòng nhập nội dung cần hỗ trợ' })}
            error={Boolean(errors.message)}
            helperText={errors.message?.message}
          />
          <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ borderRadius: 999, alignSelf: 'flex-start', px: 4 }}>
            Gửi liên hệ
          </Button>
        </Box>
      </Box>
    </Container>
  )
}
