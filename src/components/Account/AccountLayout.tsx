import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { useAuth } from '../../context/AuthContext'
import { ACCOUNT_NAV_ITEMS } from '../../config/accountNav'
import { BRAND } from '../../config/brand'

const CARD_SX = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 3,
} as const

interface AccountLayoutProps {
  title: string
  /** Một dòng mô tả dưới tiêu đề — bỏ trống nếu trang đã tự rõ nghĩa. */
  description?: string
  children: ReactNode
}

export default function AccountLayout({ title, description, children }: AccountLayoutProps) {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()

  // Cùng luồng với nút Đăng xuất trên Header — đừng để 2 chỗ hành xử khác nhau
  const handleLogout = () => {
    signOut()
    toast.success('Đã đăng xuất')
    navigate('/login', { replace: true })
  }

  return (
    <Container sx={{ py: { xs: 3, md: 5 } }}>
      <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        {/* ── Sidebar ── */}
        <Box sx={{ ...CARD_SX, width: { xs: '100%', md: 264 }, flexShrink: 0, overflow: 'hidden' }}>
          {user && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
                <Avatar
                  src={user.avatarUrl ?? undefined}
                  sx={{ width: 44, height: 44, bgcolor: BRAND.teal, color: BRAND.ink, fontWeight: 700 }}
                >
                  {user.fullName.charAt(0)}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
                    {user.fullName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap component="div">
                    {user.email}
                  </Typography>
                </Box>
              </Box>
              <Divider />
            </>
          )}

          {/* Trên mobile cuộn ngang: 4 mục xếp dọc chiếm nửa màn hình trước khi thấy nội dung */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              gap: 0.25,
              p: 1,
              overflowX: { xs: 'auto', md: 'visible' },
            }}
          >
            {ACCOUNT_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <Box
                key={to}
                component={NavLink}
                to={to}
                end={end}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 2,
                  py: 1.25,
                  borderRadius: 2,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  color: 'text.secondary',
                  fontWeight: 600,
                  fontSize: 14,
                  transition: 'background-color .15s, color .15s',
                  '&:hover': { bgcolor: BRAND.paper, color: 'text.primary' },
                  '&.active': {
                    bgcolor: BRAND.paper,
                    color: BRAND.teal,
                    fontWeight: 700,
                    // Vạch teal bên trái: chỉ báo dứt khoát, không mơ hồ như đổi mỗi nền
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: 8,
                      bottom: 8,
                      width: 3,
                      borderRadius: 999,
                      bgcolor: BRAND.teal,
                      display: { xs: 'none', md: 'block' },
                    },
                  },
                }}
              >
                <Icon fontSize="small" />
                {label}
              </Box>
            ))}
          </Box>

          <Divider />

          <Box
            component="button"
            type="button"
            onClick={handleLogout}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              width: '100%',
              px: 3,
              py: 1.75,
              border: 'none',
              bgcolor: 'transparent',
              font: 'inherit',
              fontWeight: 600,
              fontSize: 14,
              color: 'error.main',
              cursor: 'pointer',
              textAlign: 'left',
              '&:hover': { bgcolor: BRAND.paper },
            }}
          >
            <LogoutRoundedIcon fontSize="small" />
            Đăng xuất
          </Box>
        </Box>

        {/* ── Nội dung ── */}
        <Box sx={{ ...CARD_SX, flex: 1, width: '100%', p: { xs: 2.5, md: 4 } }}>
          <Box sx={{ mb: 3 }}>
            <Typography component="h1" sx={{ fontWeight: 800, fontSize: 22 }}>
              {title}
            </Typography>
            {description && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {description}
              </Typography>
            )}
          </Box>

          {children}
        </Box>
      </Box>
    </Container>
  )
}
