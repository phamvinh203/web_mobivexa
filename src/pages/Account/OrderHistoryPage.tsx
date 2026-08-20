import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import type { ChipProps } from '@mui/material/Chip'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import AccountLayout from '../../components/Account/AccountLayout'
import EmptyState from '../../components/common/EmptyState'
import { ORDERS } from '../../mocks/orders'
import type { OrderStatus } from '../../mocks/orders'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: ChipProps['color'] }> = {
  processing: { label: 'Đang xử lý', color: 'default' },
  shipping: { label: 'Đang giao', color: 'info' },
  completed: { label: 'Hoàn thành', color: 'success' },
  cancelled: { label: 'Đã hủy', color: 'error' },
}

export default function OrderHistoryPage() {
  const navigate = useNavigate()

  return (
    <AccountLayout>
      <Typography sx={{ fontWeight: 800, fontSize: 18, mb: 2.5 }}>Đơn hàng của tôi</Typography>

      {ORDERS.length === 0 ? (
        <EmptyState
          compact
          icon={ReceiptLongRoundedIcon}
          title="Bạn chưa có đơn hàng nào"
          description="Đơn hàng của bạn sẽ xuất hiện ở đây sau khi đặt mua thành công."
          actionLabel="Khám phá sản phẩm"
          actionTo="/san-pham"
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {ORDERS.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
            const status = STATUS_CONFIG[order.status]

            return (
              <Box
                key={order.id}
                onClick={() => navigate(`/tai-khoan/don-hang/${order.id}`)}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  p: 2.5,
                  cursor: 'pointer',
                  transition: 'border-color .15s',
                  '&:hover': { borderColor: BRAND.teal },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                  <Typography sx={{ fontWeight: 700 }}>#{order.id}</Typography>
                  <Chip size="small" label={status.label} color={status.color} sx={{ fontWeight: 700 }} />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Ngày đặt: {order.date} · {itemCount} sản phẩm
                  </Typography>
                  <Typography sx={{ fontWeight: 800, color: 'error.main' }}>{formatVND(order.total)}</Typography>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}
    </AccountLayout>
  )
}
