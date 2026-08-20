import { useParams, Link as RouterLink, Navigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import CheckoutReviewRow from '../../components/Checkout/CheckoutReviewRow'
import { ORDERS } from '../../mocks/orders'
import type { OrderStatus } from '../../mocks/orders'
import { PRODUCTS } from '../../mocks/products'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'processing', label: 'Đặt hàng thành công' },
  { status: 'processing', label: 'Đang xử lý' },
  { status: 'shipping', label: 'Đang giao hàng' },
  { status: 'completed', label: 'Hoàn thành' },
]

const ACTIVE_STEP_INDEX: Record<OrderStatus, number> = {
  processing: 1,
  shipping: 2,
  completed: 3,
  cancelled: -1,
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const order = ORDERS.find((o) => o.id === orderId)

  if (!order) {
    return <Navigate to="/tai-khoan/don-hang" replace />
  }

  const rows = order.items
    .map((item) => ({ item, product: PRODUCTS.find((p) => p.id === item.productId) }))
    .filter((row): row is { item: (typeof order.items)[number]; product: NonNullable<typeof row.product> } =>
      Boolean(row.product),
    )

  const subtotal = rows.reduce((sum, row) => sum + row.product.price * row.item.quantity, 0)
  const shippingFee = order.total - subtotal

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to="/tai-khoan/don-hang" underline="hover" color="inherit">
          Đơn hàng của tôi
        </Link>
        <Typography color="text.primary">#{order.id}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Đơn hàng #{order.id}
        </Typography>
        <Button component={RouterLink} to="/tai-khoan/don-hang" variant="outlined" sx={{ borderRadius: 999 }}>
          Quay lại danh sách
        </Button>
      </Box>

      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: { xs: 2.5, sm: 4 }, mb: 3 }}>
        {order.status === 'cancelled' ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'error.main' }}>
            <CancelRoundedIcon />
            <Typography sx={{ fontWeight: 700 }}>Đơn hàng đã bị hủy</Typography>
          </Box>
        ) : (
          <Stepper activeStep={ACTIVE_STEP_INDEX[order.status]} alternativeLabel>
            {STEPS.map((step) => (
              <Step key={step.label}>
                <StepLabel>{step.label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2, width: '100%' }}>
          <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Sản phẩm</Typography>
          {rows.map(({ item, product }) => (
            <CheckoutReviewRow key={product.id} product={product} quantity={item.quantity} />
          ))}
        </Box>

        <Box sx={{ flex: 1, width: '100%', bgcolor: BRAND.paper, borderRadius: 3, p: 3 }}>
          <Typography sx={{ fontWeight: 800, mb: 2 }}>Thông tin đơn hàng</Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>Ngày đặt</Typography>
            <Typography sx={{ fontWeight: 600 }}>{order.date}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>Trạng thái</Typography>
            <Chip
              size="small"
              label={
                order.status === 'completed'
                  ? 'Hoàn thành'
                  : order.status === 'shipping'
                    ? 'Đang giao'
                    : order.status === 'cancelled'
                      ? 'Đã hủy'
                      : 'Đang xử lý'
              }
              color={
                order.status === 'completed'
                  ? 'success'
                  : order.status === 'shipping'
                    ? 'info'
                    : order.status === 'cancelled'
                      ? 'error'
                      : 'default'
              }
              sx={{ fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>Thanh toán</Typography>
            <Typography sx={{ fontWeight: 600 }}>Khi nhận hàng (COD)</Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>Tạm tính</Typography>
            <Typography sx={{ fontWeight: 600 }}>{formatVND(subtotal)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>Phí vận chuyển</Typography>
            <Typography sx={{ fontWeight: 600 }}>{shippingFee <= 0 ? 'Miễn phí' : formatVND(shippingFee)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography sx={{ fontWeight: 700 }}>Tổng cộng</Typography>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'error.main' }}>
              {formatVND(order.total)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Container>
  )
}
