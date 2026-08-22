import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import CartItemRow from '../../components/Cart/CartItemRow'
import OrderSummaryCard from '../../components/Cart/OrderSummaryCard'
import EmptyState from '../../components/common/EmptyState'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import { cartKeys, clearCart, removeCartItem, updateCartItem } from '../../services/Cart/CartService'
import { useCart } from '../../hooks/useCart'
import { SHIPPING_FEE } from '../../config/orderStatus'
import { toastApiError } from '../../utils/apiError'

export default function CartPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { items, itemCount, subtotal, isPending, isError, refetch } = useCart()

  const invalidate = () => queryClient.invalidateQueries({ queryKey: cartKeys.all })

  const updateMutation = useMutation({
    mutationFn: updateCartItem,
    onSuccess: invalidate,
    // 400 khi vượt tồn kho — nút + đã chặn sẵn, đây là lưới an toàn khi tồn kho
    // vừa đổi ở phía khác
    onError: (err) => toastApiError(err, 'Không cập nhật được số lượng'),
  })

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: (result) => {
      toast.info(result.message)
      invalidate()
    },
    onError: (err) => toastApiError(err, 'Không xoá được sản phẩm'),
  })

  const clearMutation = useMutation({
    mutationFn: clearCart,
    onSuccess: (result) => {
      toast.info(result.message)
      invalidate()
    },
    onError: (err) => toastApiError(err, 'Không xoá được giỏ hàng'),
  })

  if (isPending) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton width={280} height={48} sx={{ mb: 3 }} />
        <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 2, width: '100%' }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={110} sx={{ mb: 2 }} />
            ))}
          </Box>
          <Skeleton variant="rounded" height={260} sx={{ flex: 1, width: '100%' }} />
        </Box>
      </Container>
    )
  }

  if (isError) {
    return (
      <Container sx={{ py: 4 }}>
        <QueryErrorAlert message="Không tải được giỏ hàng." onRetry={() => refetch()} />
      </Container>
    )
  }

  if (itemCount === 0) {
    return (
      <Container>
        <EmptyState
          icon={ShoppingCartOutlinedIcon}
          title="Giỏ hàng của bạn đang trống"
          description="Hãy khám phá thêm sản phẩm và thêm vào giỏ hàng nhé."
          actionLabel="Tiếp tục mua sắm"
          actionTo="/san-pham"
        />
      </Container>
    )
  }

  const busy = updateMutation.isPending || removeMutation.isPending || clearMutation.isPending

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Giỏ hàng ({itemCount} sản phẩm)
        </Typography>
        <Button color="error" disabled={busy} onClick={() => clearMutation.mutate()}>
          Xoá toàn bộ
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2, width: '100%' }}>
          {items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              disabled={busy}
              onQuantityChange={(quantity) => updateMutation.mutate({ itemId: item.id, quantity })}
              onRemove={() => removeMutation.mutate(item.id)}
            />
          ))}
        </Box>

        <Box sx={{ flex: 1, width: '100%', position: { md: 'sticky' }, top: { md: 88 } }}>
          <OrderSummaryCard
            subtotal={subtotal}
            shippingFee={SHIPPING_FEE}
            total={subtotal + SHIPPING_FEE}
            buttonLabel="Tiến hành thanh toán"
            buttonDisabled={busy}
            onButtonClick={() => navigate('/thanh-toan')}
          />
        </Box>
      </Box>
    </Container>
  )
}
