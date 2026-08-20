import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { BRAND } from '../../config/brand'

const NAV_ITEMS = [
  { to: '/tai-khoan', label: 'Thông tin tài khoản', icon: PersonOutlinedIcon, end: true },
  { to: '/tai-khoan/don-hang', label: 'Đơn hàng của tôi', icon: ReceiptLongRoundedIcon, end: false },
]

interface AccountLayoutProps {
  children: ReactNode
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  // Cùng luồng với nút Đăng xuất trên Header — đừng để 2 chỗ hành xử khác nhau
  const handleLogout = () => {
    signOut()
    toast.success('Đã đăng xuất')
    navigate('/login', { replace: true })
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Tài khoản của tôi
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <Box
              key={to}
              component={NavLink}
              to={to}
              end={end}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 2,
                py: 1.25,
                borderRadius: 2,
                textDecoration: 'none',
                color: 'text.primary',
                fontWeight: 600,
                mb: 0.5,
                '&.active': { bgcolor: BRAND.paper, color: BRAND.teal },
                '&:hover': { bgcolor: BRAND.paper },
              }}
            >
              <Icon fontSize="small" />
              {label}
            </Box>
          ))}

          <Box
            onClick={handleLogout}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 2,
              py: 1.25,
              borderRadius: 2,
              color: 'error.main',
              fontWeight: 600,
              cursor: 'pointer',
              '&:hover': { bgcolor: BRAND.paper },
            }}
          >
            <LogoutRoundedIcon fontSize="small" />
            Đăng xuất
          </Box>
        </Box>

        <Box sx={{ flex: 1, width: '100%' }}>{children}</Box>
      </Box>
    </Container>
  )
}
