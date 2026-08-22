import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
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
import Skeleton from '@mui/material/Skeleton'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import OrderItemRow from '../../components/Order/OrderItemRow'
import SummaryRow from '../../components/common/SummaryRow'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import { cancelOrder, getMyOrder, orderKeys } from '../../services/Order/OrderService'
import {
  ORDER_STATUS_CONFIG,
  ORDER_STEPS,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_CONFIG,
  canCancelOrder,
  canResumePayment,
  orderStepIndex,
} from '../../config/orderStatus'
import { toastApiError } from '../../utils/apiError'
import { formatDate, formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: orderKeys.detail(orderId ?? ''),
    queryFn: () => getMyOrder(orderId as string),
    enabled: Boolean(orderId),
    retry: false,
  })

  const cancelMutation = useMutation({
    mutationFn: cancelOrder,
    onSuccess: (result) => {
      toast.success(result.message)
      // cancelOrder trả về đơn đã cập nhật — nhét thẳng vào cache thay vì
      // invalidate rồi GET lại chính cái đơn đang mở
      queryClient.setQueryData(orderKeys.detail(result.order.id), { order: result.order })
      queryClient.invalidateQueries({ queryKey: orderKeys.lists })
    },
    // 400 nếu đơn đã giao hoặc đã hủy
    onError: (err) => toastApiError(err, 'Không hủy được đơn hàng'),
  })

  if (isPending) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton width={260} height={24} sx={{ mb: 2 }} />
        <Skeleton width={320} height={48} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={120} sx={{ mb: 3 }} />
        <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
          <Skeleton variant="rounded" height={220} sx={{ flex: 2, width: '100%' }} />
          <Skeleton variant="rounded" height={260} sx={{ flex: 1, width: '100%' }} />
        </Box>
      </Container>
    )
  }

  if (isError || !data) {
    return (
      <Container sx={{ py: 4 }}>
        <QueryErrorAlert message="Không tìm thấy đơn hàng này." onRetry={() => refetch()} />
        <Box sx={{ mt: 3 }}>
          <Button component={RouterLink} to="/tai-khoan/don-hang" variant="contained" sx={{ borderRadius: 999 }}>
            Quay lại danh sách
          </Button>
        </Box>
      </Container>
    )
  }

  const { order } = data
  const status = ORDER_STATUS_CONFIG[order.status]
  const payment = PAYMENT_STATUS_CONFIG[order.paymentStatus]
  const isCancelled = order.status === 'CANCELLED'
  const shippingAddress = [
    order.shippingDetail,
    order.shippingWard,
    order.shippingDistrict,
    order.shippingProvince,
  ].join(', ')

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to="/tai-khoan/don-hang" underline="hover" color="inherit">
          Đơn hàng của tôi
        </Link>
        <Typography color="text.primary">#{order.orderCode}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Đơn hàng #{order.orderCode}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {canResumePayment(order) && (
            <Button variant="contained" onClick={() => navigate(`/thanh-toan/${order.id}`)} sx={{ borderRadius: 999 }}>
              Thanh toán
            </Button>
          )}
          {canCancelOrder(order.status) && (
            <Button
              color="error"
              variant="outlined"
              disabled={cancelMutation.isPending}
              onClick={() => {
                if (window.confirm(`Hủy đơn hàng #${order.orderCode}?`)) cancelMutation.mutate({ id: order.id })
              }}
              sx={{ borderRadius: 999 }}
            >
              Hủy đơn
            </Button>
          )}
          <Button component={RouterLink} to="/tai-khoan/don-hang" variant="outlined" sx={{ borderRadius: 999 }}>
            Quay lại
          </Button>
        </Box>
      </Box>

      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: { xs: 2.5, sm: 4 }, mb: 3 }}>
        {isCancelled ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'error.main' }}>
            <CancelRoundedIcon />
            <Box>
              <Typography sx={{ fontWeight: 700 }}>Đơn hàng đã bị hủy</Typography>
              {order.cancelReason && (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Lý do: {order.cancelReason}
                </Typography>
              )}
            </Box>
          </Box>
        ) : (
          <Stepper activeStep={orderStepIndex(order.status)} alternativeLabel>
            {ORDER_STEPS.map((step) => (
              <Step key={step}>
                <StepLabel>{ORDER_STATUS_CONFIG[step].label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2, width: '100%' }}>
          <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Sản phẩm</Typography>
          {order.items.map((item) => (
            <OrderItemRow key={item.id} item={item} />
          ))}

          <Typography sx={{ fontWeight: 800, mt: 4, mb: 1.5 }}>Địa chỉ giao hàng</Typography>
          <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 2.5 }}>
            <Typography sx={{ fontWeight: 700 }}>
              {order.shippingName} · {order.shippingPhone}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {shippingAddress}
            </Typography>
            {order.note && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                Ghi chú: {order.note}
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ flex: 1, width: '100%', bgcolor: BRAND.paper, borderRadius: 3, p: 3 }}>
          <Typography sx={{ fontWeight: 800, mb: 2 }}>Thông tin đơn hàng</Typography>

          <SummaryRow label="Ngày đặt" value={formatDate(order.createdAt)} />
          <SummaryRow
            label="Trạng thái"
            value={<Chip size="small" label={status.label} color={status.color} sx={{ fontWeight: 700 }} />}
          />
          <SummaryRow label="Thanh toán" value={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
          <SummaryRow
            label="Tình trạng"
            value={<Chip size="small" label={payment.label} color={payment.color} sx={{ fontWeight: 700 }} />}
          />

          <Divider sx={{ my: 2 }} />

          <SummaryRow label="Tạm tính" value={formatVND(order.subtotal)} />
          <SummaryRow
            label="Phí vận chuyển"
            value={Number(order.shippingFee) === 0 ? 'Miễn phí' : formatVND(order.shippingFee)}
          />

          {/* couponCode là snapshot lúc đặt — mã có bị xoá sau đó thì đơn cũ vẫn đọc được */}
          {Number(order.discount) > 0 && (
            <SummaryRow
              label={order.couponCode ? `Giảm giá (${order.couponCode})` : 'Giảm giá'}
              value={`-${formatVND(order.discount)}`}
            />
          )}

          <Divider sx={{ my: 2 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 800 }}>Tổng cộng</Typography>
            <Typography sx={{ fontWeight: 800, color: 'error.main', fontSize: 20 }}>
              {formatVND(order.total)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Container>
  )
}
