import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import { alpha } from '@mui/material/styles'
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import { validateEmail, validateFullName } from '../../utils/validators'
import { BRAND } from '../../config/brand'
import { STORE_CONTACT } from '../../config/store'
import { enterAnimation } from '../../config/motion'

interface ContactFormValues {
  fullName: string
  email: string
  message: string
}

/** Hotline nổi bật riêng, 3 kênh còn lại hiển thị dạng card ngang. */
const CONTACT_INFO = [
  {
    icon: EmailRoundedIcon,
    title: 'Email',
    value: STORE_CONTACT.email,
    href: `mailto:${STORE_CONTACT.email}`,
  },
  { icon: PlaceRoundedIcon, title: 'Địa chỉ', value: STORE_CONTACT.address },
  { icon: AccessTimeRoundedIcon, title: 'Giờ làm việc', value: STORE_CONTACT.hours },
]

/** Tiêu đề mục theo ngôn ngữ trang chủ: gạch teal + chữ overline cách chữ rộng. */
function SectionEyebrow({ children }: { children: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ width: 36, height: 2, bgcolor: BRAND.teal, borderRadius: 1 }} />
      <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 800, letterSpacing: 2.5, lineHeight: 1 }}>
        {children}
      </Typography>
    </Box>
  )
}

/** Icon trong ô nền teal nhạt — cùng kiểu với các card cam kết ở trang Giới thiệu. */
function IconTile({ icon: Icon }: { icon: typeof LocalPhoneRoundedIcon }) {
  return (
    <Box
      aria-hidden
      sx={{
        width: 44,
        height: 44,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 2.5,
        bgcolor: alpha(BRAND.teal, 0.1),
      }}
    >
      <Icon sx={{ color: BRAND.teal, fontSize: 24 }} />
    </Box>
  )
}

/** Card hotline nền đậm: kênh liên hệ nhanh nhất đặt lên đầu cột trái. */
function HotlineCard() {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: 3,
        borderRadius: 3,
        color: '#fff',
        bgcolor: BRAND.ink,
        ...enterAnimation('mv-fade-up', 600),
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(70% 110% at 100% 0%, ${alpha(BRAND.teal, 0.28)} 0%, transparent 70%)`,
        }}
      />
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconTile icon={LocalPhoneRoundedIcon} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700 }}>Hotline</Typography>
          <Typography variant="caption" sx={{ color: 'grey.400' }}>
            {STORE_CONTACT.hours}
          </Typography>
        </Box>
      </Box>
      <Button
        component="a"
        href={`tel:${STORE_CONTACT.hotline.replace(/\s/g, '')}`}
        sx={{
          position: 'relative',
          mt: 1.5,
          p: 0,
          minWidth: 0,
          fontWeight: 800,
          fontSize: { xs: 26, md: 30 },
          lineHeight: 1.2,
          color: '#fff',
          letterSpacing: '0.01em',
          '&:hover': { color: BRAND.teal, bgcolor: 'transparent' },
          '&:focus-visible': { outline: `2px solid ${BRAND.teal}`, outlineOffset: 4 },
        }}
      >
        {STORE_CONTACT.hotline}
      </Button>
    </Box>
  )
}

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    // Báo lỗi khi rời ô nhập thay vì đợi đến lúc bấm gửi
    mode: 'onBlur',
    defaultValues: { fullName: '', email: '', message: '' },
  })

  const onSubmit = async (data: ContactFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    toast.success(`Cảm ơn ${data.fullName}, chúng tôi đã nhận được liên hệ của bạn!`)
    reset()
  }

  return (
    <Container sx={{ pt: { xs: 6, md: 8 }, pb: { xs: 7, md: 10 } }}>
      <Box sx={{ ...enterAnimation('mv-fade-up', 500) }}>
        <SectionEyebrow>Liên hệ</SectionEyebrow>
      </Box>
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: 800,
          fontSize: { xs: 28, md: 38 },
          letterSpacing: '-0.01em',
          mt: 2,
          ...enterAnimation('mv-fade-up', 600, 80),
        }}
      >
        Luôn sẵn sàng <Box component="span" sx={{ color: BRAND.teal }}>hỗ trợ bạn</Box>
      </Typography>
      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 560,
          color: 'text.secondary',
          lineHeight: 1.7,
          ...enterAnimation('mv-fade-up', 600, 160),
        }}
      >
        Có thắc mắc về sản phẩm hay đơn hàng? Gọi hotline để được giải đáp ngay, hoặc gửi tin nhắn — đội ngũ Mobivexa
        sẽ phản hồi trong thời gian sớm nhất.
      </Typography>

      <Box
        sx={{
          mt: { xs: 4, md: 6 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1.4fr' },
          gap: { xs: 3, md: 4 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 2.5 } }}>
          <HotlineCard />

          {CONTACT_INFO.map(({ icon: Icon, title, value, href }, i) => {
            const card = (
              <>
                <IconTile icon={Icon} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25, lineHeight: 1.6 }}>
                    {value}
                  </Typography>
                </Box>
              </>
            )

            return (
              <Box
                key={title}
                component={href ? 'a' : 'div'}
                {...(href && { href })}
                sx={{
                  display: 'flex',
                  gap: 2,
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: '#fff',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: '0 8px 24px rgba(16, 19, 22, .06)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 250ms cubic-bezier(.2, .7, .2, 1), border-color 250ms, box-shadow 250ms',
                  ...enterAnimation('mv-fade-up', 600, (i + 1) * 90),
                  ...(href && {
                    cursor: 'pointer',
                    '&:hover': { borderColor: alpha(BRAND.teal, 0.55) },
                    '&:focus-visible': { outline: `2px solid ${BRAND.teal}`, outlineOffset: 2 },
                  }),
                }}
              >
                {card}
              </Box>
            )
          })}
        </Box>

        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            p: { xs: 2.5, md: 4 },
            borderRadius: 3,
            bgcolor: '#fff',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 8px 24px rgba(16, 19, 22, .08)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            ...enterAnimation('mv-fade-up', 600, 150),
          }}
        >
          <Box>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 800 }}>
              Gửi tin nhắn cho chúng tôi
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Điền đủ thông tin bên dưới, chúng tôi sẽ liên hệ lại qua email của bạn.
            </Typography>
          </Box>

          <TextField
            label="Họ tên"
            fullWidth
            autoComplete="name"
            {...register('fullName', { validate: validateFullName })}
            error={Boolean(errors.fullName)}
            helperText={errors.fullName?.message}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            {...register('email', { validate: validateEmail })}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            label="Nội dung"
            fullWidth
            multiline
            minRows={5}
            {...register('message', { required: 'Vui lòng nhập nội dung cần hỗ trợ' })}
            error={Boolean(errors.message)}
            helperText={errors.message?.message}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            loading={isSubmitting}
            endIcon={<SendRoundedIcon />}
            sx={{
              borderRadius: 999,
              px: 4,
              alignSelf: { xs: 'stretch', sm: 'flex-start' },
              '& .MuiButton-endIcon': { transition: 'transform 250ms cubic-bezier(.2, .7, .2, 1)' },
              '&:hover .MuiButton-endIcon': { transform: 'translateX(4px)' },
            }}
          >
            Gửi liên hệ
          </Button>
          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
            Thông tin của bạn chỉ được dùng để liên hệ và hỗ trợ, không chia sẻ cho bên thứ ba.
          </Typography>
        </Box>
      </Box>
    </Container>
  )
}
