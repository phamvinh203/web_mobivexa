import { useLocation, Link as RouterLink, Navigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Chip from '@mui/material/Chip'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import SummaryRow from '../../components/common/SummaryRow'
import { getMyOrder, orderKeys } from '../../services/Order/OrderService'
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_CONFIG } from '../../config/orderStatus'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

interface OrderSuccessState {
  orderId: string
}

export default function OrderSuccessPage() {
  const location = useLocation()
  const state = location.state as OrderSuccessState | null

  // Lấy đơn từ BE thay vì nhận qua router state: F5 vẫn còn dữ liệu, và số tiền
  // hiển thị đúng bằng total BE đã chốt chứ không phải con số FE tự tính.
  const { data, isPending } = useQuery({
    queryKey: orderKeys.detail(state?.orderId ?? ''),
    queryFn: () => getMyOrder(state?.orderId as string),
    enabled: Boolean(state?.orderId),
  })

  if (!state?.orderId) {
    return <Navigate to="/" replace />
  }

  const order = data?.order

  return (
    <Container sx={{ py: 10, textAlign: 'center' }}>
      <CheckCircleRoundedIcon sx={{ fontSize: 88, color: BRAND.teal }} />
      <Typography variant="h4" sx={{ fontWeight: 800, mt: 2 }}>
        Đặt hàng thành công!
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1 }}>
        Cảm ơn {order?.shippingName || 'bạn'} đã mua sắm tại Mobivexa. Đơn hàng của bạn đang được xử lý.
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
          minWidth: 300,
        }}
      >
        {isPending || !order ? (
          <>
            <Skeleton width={220} />
            <Skeleton width={220} />
            <Skeleton width={220} />
          </>
        ) : (
          <>
            <SummaryRow label="Mã đơn hàng" value={order.orderCode} />
            <SummaryRow
              label="Tổng tiền"
              value={<Box sx={{ color: 'error.main' }}>{formatVND(order.total)}</Box>}
            />
            <SummaryRow label="Phương thức" value={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
            {/* Nhãn lấy từ config chung — trước đây ternary tự chế ở đây khiến
                trang này ghi "Chờ chuyển khoản" còn hai trang đơn hàng ghi
                "Chưa thanh toán" cho cùng một giá trị UNPAID, và bỏ sót REFUNDED */}
            <SummaryRow
              label="Tình trạng"
              value={
                <Chip
                  size="small"
                  label={PAYMENT_STATUS_CONFIG[order.paymentStatus].label}
                  color={PAYMENT_STATUS_CONFIG[order.paymentStatus].color}
                  sx={{ fontWeight: 700 }}
                />
              }
            />
          </>
        )}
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
