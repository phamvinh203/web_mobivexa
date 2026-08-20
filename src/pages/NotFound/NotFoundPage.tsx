import { Link as RouterLink } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'
import { BRAND } from '../../config/brand'

export default function NotFoundPage() {
  return (
    <Container sx={{ py: 12, textAlign: 'center' }}>
      <SearchOffRoundedIcon sx={{ fontSize: 96, color: BRAND.teal }} />
      <Typography variant="h2" sx={{ fontWeight: 800, mt: 2 }}>
        404
      </Typography>
      <Typography variant="h6" sx={{ fontWeight: 700, mt: 1 }}>
        Không tìm thấy trang bạn cần
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1 }}>
        Trang bạn truy cập có thể đã bị xóa hoặc không tồn tại.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" size="large" sx={{ mt: 4, borderRadius: 999, px: 4 }}>
        Về trang chủ
      </Button>
    </Container>
  )
}
