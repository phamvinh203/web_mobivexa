import { Outlet } from 'react-router-dom'
import Box from '@mui/material/Box'
import Header from './Header'
import Footer from './Footer'
import CompareBar from '../Compare/CompareBar'

export default function Layout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      {/* Nền lưới mảnh cho toàn site — các khối nội dung nền trắng nổi lên trên */}
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          backgroundColor: 'var(--brand-paper)',
          backgroundImage:
            'linear-gradient(var(--brand-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--brand-grid-line) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <Outlet />
      </Box>

      <Footer />

      {/* Bám theo mọi trang: chọn sản phẩm ở trang chủ rồi sang danh mục vẫn thấy */}
      <CompareBar />
    </Box>
  )
}
