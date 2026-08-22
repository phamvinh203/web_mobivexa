import { useNavigate } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import AccountLayout from '../../components/Account/AccountLayout'
import EmptyState from '../../components/common/EmptyState'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import PaginationBar from '../../components/common/PaginationBar'
import { usePageParam } from '../../hooks/usePageParam'
import { getMyOrders, orderKeys } from '../../services/Order/OrderService'
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from '../../config/orderStatus'
import { formatDate, formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

const PAGE_SIZE = 10

export default function OrderHistoryPage() {
  const navigate = useNavigate()
  const [page, setPage] = usePageParam()

  const query = { page, limit: PAGE_SIZE }
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: orderKeys.list(query),
    queryFn: () => getMyOrders(query),
    placeholderData: keepPreviousData,
  })

  const orders = data?.orders ?? []
  const pagination = data?.pagination

  return (
    <AccountLayout title="Đơn hàng" description="Theo dõi trạng thái các đơn bạn đã đặt.">
      {isPending && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={112} />
          ))}
        </Box>
      )}

      {isError && <QueryErrorAlert message="Không tải được danh sách đơn hàng." onRetry={() => refetch()} />}

      {!isPending && !isError && orders.length === 0 && (
        <EmptyState
          compact
          icon={ReceiptLongRoundedIcon}
          title="Bạn chưa có đơn hàng nào"
          description="Đơn hàng của bạn sẽ xuất hiện ở đây sau khi đặt mua thành công."
          actionLabel="Khám phá sản phẩm"
          actionTo="/san-pham"
        />
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {orders.map((order) => {
          const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
          const status = ORDER_STATUS_CONFIG[order.status]
          const payment = PAYMENT_STATUS_CONFIG[order.paymentStatus]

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
                transition: 'background-color .15s',
                '&:hover': { bgcolor: BRAND.paper },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography sx={{ fontWeight: 700 }}>#{order.orderCode}</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip size="small" label={status.label} color={status.color} sx={{ fontWeight: 700 }} />
                  <Chip size="small" label={payment.label} color={payment.color} variant="outlined" sx={{ fontWeight: 600 }} />
                </Box>
              </Box>

              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {formatDate(order.createdAt)} · {itemCount} sản phẩm
              </Typography>

              <Typography sx={{ fontWeight: 800, color: 'error.main', mt: 1 }}>{formatVND(order.total)}</Typography>
            </Box>
          )
        })}
      </Box>

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}
    </AccountLayout>
  )
}
