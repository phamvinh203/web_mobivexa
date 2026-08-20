import { useLocation, Link as RouterLink, Navigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

interface OrderSuccessState {
  orderId: string
  total: number
  fullName: string
}

export default function OrderSuccessPage() {
  const location = useLocation()
  const state = location.state as OrderSuccessState | null

  if (!state) {
    return <Navigate to="/" replace />
  }

  return (
    <Container sx={{ py: 10, textAlign: 'center' }}>
      <CheckCircleRoundedIcon sx={{ fontSize: 88, color: BRAND.teal }} />
      <Typography variant="h4" sx={{ fontWeight: 800, mt: 2 }}>
        Đặt hàng thành công!
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1 }}>
        Cảm ơn {state.fullName || 'bạn'} đã mua sắm tại Mobivexa. Đơn hàng của bạn đang được xử lý.
      </Typography>

      <Box
        sx={{
          display: 'inline-flex',
          flexDirection: 'column',
          gap: 1,
          mt: 4,
          p: 3,
          borderRadius: 3,
          bgcolor: BRAND.paper,
          minWidth: 280,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
          <Typography sx={{ color: 'text.secondary' }}>Mã đơn hàng</Typography>
          <Typography sx={{ fontWeight: 700 }}>{state.orderId}</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
          <Typography sx={{ color: 'text.secondary' }}>Tổng tiền</Typography>
          <Typography sx={{ fontWeight: 700, color: 'error.main' }}>{formatVND(state.total)}</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4, flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/tai-khoan/don-hang" variant="outlined" size="large" sx={{ borderRadius: 999, px: 3 }}>
          Xem đơn hàng của tôi
        </Button>
        <Button component={RouterLink} to="/" variant="contained" size="large" sx={{ borderRadius: 999, px: 3 }}>
          Tiếp tục mua sắm
        </Button>
      </Box>
    </Container>
  )
}
