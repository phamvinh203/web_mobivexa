import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import InputBase from '@mui/material/InputBase'
import Drawer from '@mui/material/Drawer'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import SearchIcon from '@mui/icons-material/Search'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'
import { useCategories } from '../../hooks/useCategories'
import { useCart } from '../../hooks/useCart'
import { useFavoriteCount } from '../../hooks/useFavorites'
import { ACCOUNT_NAV_ITEMS } from '../../config/accountNav'
import { HEADER_HEIGHT } from '../../config/layout'
import { BRAND } from '../../config/brand'
import Logo from './Logo'

const NAV_LINKS = [
  { to: '/tin-tuc', label: 'Tin tức' },
  { to: '/gioi-thieu', label: 'Giới thiệu' },
  { to: '/lien-he', label: 'Liên hệ' },
]

// Dùng chung cho ô tìm kiếm desktop và ô bung ra trên mobile
const searchFieldSx = {
  display: 'flex',
  alignItems: 'center',
  height: 42,
  px: 2,
  borderRadius: 999,
  bgcolor: BRAND.paper,
  border: '1px solid',
  borderColor: 'divider',
  transition: 'border-color .15s, background-color .15s',
  '&:focus-within': { borderColor: BRAND.teal, bgcolor: '#fff' },
} as const

export default function Header() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const { user, signOut } = useAuth()
  // Chỉ dùng trong Drawer mobile, mà Drawer không mount con khi đóng — nên đừng
  // gọi API trên mọi route chỉ để không ai đọc tới.
  const { categories } = useCategories({ enabled: mobileOpen })
  // useCart tự bỏ qua khi chưa đăng nhập — khách vãng lai không có giỏ ở server
  const { itemCount } = useCart()
  // Cùng cache với trái tim trên mọi card — bấm tim ở đâu thì badge đổi ngay ở
  // đây, không phải gọi thêm endpoint đếm riêng.
  const favoriteCount = useFavoriteCount()
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null)

  const handleLogout = () => {
    setAccountAnchor(null)
    signOut()
    toast.success('Đã đăng xuất')
    navigate('/login', { replace: true })
  }

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const query = searchValue.trim()
    setMobileSearchOpen(false)
    navigate(query ? `/san-pham?q=${encodeURIComponent(query)}` : '/san-pham')
  }

  return (
    <>
      <AppBar
        position="sticky"
        color="default"
        elevation={0}
        sx={{ bgcolor: '#fff', borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {/* Container để logo/giỏ hàng thẳng hàng với nội dung trang và footer */}
        <Toolbar disableGutters sx={{ height: HEADER_HEIGHT, minHeight: HEADER_HEIGHT }}>
          <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 2 } }}>
            <IconButton
              edge="start"
              sx={{ display: { xs: 'inline-flex', md: 'none' } }}
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu"
            >
              <MenuIcon />
            </IconButton>

            <Box
              component={RouterLink}
              to="/"
              sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, textDecoration: 'none' }}
            >
              <Logo height={{ xs: 34, sm: 38, md: 44 }} />
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexShrink: 0 }}>
              {NAV_LINKS.map((link) => (
                <Button
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  sx={{
                    color: 'text.primary',
                    fontWeight: 600,
                    px: 1.5,
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                    '&:hover': { bgcolor: BRAND.paper },
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>

            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                ...searchFieldSx,
                display: { xs: 'none', sm: 'flex' },
                // Chặn maxWidth để ô tìm kiếm không kéo dài hết màn hình rộng
                flex: 1,
                minWidth: 0,
                maxWidth: 600,
              }}
            >
              <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" />
              <InputBase
                placeholder="Tìm sản phẩm..."
                fullWidth
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                sx={{ fontSize: 15 }}
              />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto', gap: { xs: 0, sm: 0.5 } }}>
              <IconButton
                sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Tìm kiếm"
              >
                <SearchIcon />
              </IconButton>
              {user ? (
                <>
                  <IconButton onClick={(e) => setAccountAnchor(e.currentTarget)} aria-label="Tài khoản">
                    {user.avatarUrl ? (
                      <Avatar src={user.avatarUrl} alt={user.fullName} sx={{ width: 28, height: 28 }} />
                    ) : (
                      <PersonOutlineIcon />
                    )}
                  </IconButton>
                  <Menu
                    anchorEl={accountAnchor}
                    open={Boolean(accountAnchor)}
                    onClose={() => setAccountAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{ paper: { sx: { minWidth: 220, borderRadius: 2 } } }}
                  >
                    <Box sx={{ px: 2, py: 1 }}>
                      <Typography variant="subtitle2" noWrap>
                        {user.fullName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {user.email}
                      </Typography>
                    </Box>
                    <Divider />
                    {ACCOUNT_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                      <MenuItem
                        key={to}
                        component={RouterLink}
                        to={to}
                        onClick={() => setAccountAnchor(null)}
                      >
                        <Icon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                        {label}
                      </MenuItem>
                    ))}
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                      <LogoutRoundedIcon fontSize="small" sx={{ mr: 1.5 }} />
                      Đăng xuất
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <IconButton component={RouterLink} to="/login" aria-label="Đăng nhập">
                  <PersonOutlineIcon />
                </IconButton>
              )}
              <IconButton component={RouterLink} to="/tai-khoan/yeu-thich" aria-label="Sản phẩm yêu thích">
                <Badge badgeContent={favoriteCount} color="error">
                  <FavoriteBorderRoundedIcon />
                </Badge>
              </IconButton>
              <IconButton component={RouterLink} to="/gio-hang" aria-label="Giỏ hàng">
                <Badge badgeContent={itemCount} color="primary">
                  <ShoppingCartOutlinedIcon />
                </Badge>
              </IconButton>
            </Box>
          </Container>
        </Toolbar>

        <Collapse in={mobileSearchOpen} sx={{ display: { xs: 'block', sm: 'none' } }}>
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{ ...searchFieldSx, mx: 2, mb: 1.5, pr: 0.5 }}
          >
            <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" />
            <InputBase
              placeholder="Tìm sản phẩm..."
              fullWidth
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              sx={{ fontSize: 15 }}
            />
            <IconButton size="small" onClick={() => setMobileSearchOpen(false)} aria-label="Đóng tìm kiếm">
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Collapse>
      </AppBar>

      <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 260 }} role="presentation" onClick={() => setMobileOpen(false)}>
          <List>
            {categories.map((category) => (
              <ListItemButton key={category.id} component={RouterLink} to={`/danh-muc/${category.slug}`}>
                <ListItemText primary={category.name} />
              </ListItemButton>
            ))}

            <Divider sx={{ my: 1 }} />

            {NAV_LINKS.map((link) => (
              <ListItemButton key={link.to} component={RouterLink} to={link.to}>
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}

            <Divider sx={{ my: 1 }} />

            {user ? (
              <>
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="subtitle2" noWrap>
                    {user.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {user.email}
                  </Typography>
                </Box>
                {ACCOUNT_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <ListItemButton key={to} component={RouterLink} to={to}>
                    <Icon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                    <ListItemText primary={label} />
                  </ListItemButton>
                ))}
                <ListItemButton onClick={handleLogout}>
                  <LogoutRoundedIcon fontSize="small" sx={{ mr: 1.5, color: 'error.main' }} />
                  <ListItemText primary="Đăng xuất" sx={{ color: 'error.main' }} />
                </ListItemButton>
              </>
            ) : (
              <ListItemButton component={RouterLink} to="/login">
                <PersonOutlineIcon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                <ListItemText primary="Đăng nhập / Đăng ký" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  )
}
