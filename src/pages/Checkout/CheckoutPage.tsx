import { useState } from 'react'
import { useNavigate, Link as RouterLink, Navigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded'
import CheckoutReviewRow from '../../components/Checkout/CheckoutReviewRow'
import OrderSummaryCard from '../../components/Cart/OrderSummaryCard'
import CouponField from '../../components/Coupon/CouponField'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import { cartKeys } from '../../services/Cart/CartService'
import { createOrder, orderKeys } from '../../services/Order/OrderService'
import type { PaymentMethod } from '../../services/Order/OrderTypes'
import { PAYMENT_METHOD_LABEL, SHIPPING_FEE } from '../../config/orderStatus'
import { getAddresses, userKeys } from '../../services/User/UserService'
import { useCart } from '../../hooks/useCart'
import { useCouponPreview } from '../../hooks/useCoupons'
import { couponKeys } from '../../services/Coupon/CouponService'
import { toastApiError } from '../../utils/apiError'
import { BRAND } from '../../config/brand'

/**
 * BE chỉ hỗ trợ hai phương thức này. Nhãn đọc từ PAYMENT_METHOD_LABEL để trang
 * thanh toán và các trang đơn hàng luôn gọi cùng một tên; ở đây chỉ khai icon.
 */
const PAYMENT_METHOD_ICON: Record<PaymentMethod, typeof PaymentsRoundedIcon> = {
  COD: PaymentsRoundedIcon,
  BANK_TRANSFER: AccountBalanceRoundedIcon,
}

const PAYMENT_METHODS = Object.keys(PAYMENT_METHOD_ICON) as PaymentMethod[]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { items, subtotal, isPending: cartPending, isError: cartError, refetch } = useCart()

  const addressQuery = useQuery({ queryKey: userKeys.addresses, queryFn: getAddresses })
  const addresses = addressQuery.data?.addresses ?? []

  const [addressId, setAddressId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD')
  const [note, setNote] = useState('')
  // Trang chỉ giữ MÃ đang thử; số tiền giảm là thứ BE trả về cho cặp (mã, giỏ)
  // hiện tại. Giữ số tiền trong state là đóng băng nó lại, rồi lệch với tạm tính
  // ngay khi giỏ đổi ở tab khác.
  const [couponCode, setCouponCode] = useState<string | null>(null)
  const { discount, appliedCode, error: couponError, isChecking } = useCouponPreview(couponCode, items)

  // BE sắp địa chỉ mặc định lên đầu nên phần tử [0] là lựa chọn hợp lý ban đầu
  const selectedAddressId = addressId ?? addresses[0]?.id ?? null

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: ({ order }) => {
      // Bỏ mã TRƯỚC khi dọn giỏ: giỏ rỗng làm chữ ký giỏ đổi, mà mã còn đó thì
      // useCouponPreview bắn thêm một lượt thử mã cho cái giỏ vừa bị xoá sạch.
      setCouponCode(null)
      // Không truyền `items` nên BE đã đặt cả giỏ VÀ xoá sạch giỏ
      queryClient.invalidateQueries({ queryKey: cartKeys.all })
      // Đơn vừa tạo đã đầy đủ — seed thẳng vào cache để trang thành công không
      // phải GET lại và nháy skeleton ngay lúc xác nhận đặt hàng
      queryClient.setQueryData(orderKeys.detail(order.id), { order })
      queryClient.invalidateQueries({ queryKey: orderKeys.lists })

      if (order.paymentMethod === 'BANK_TRANSFER') {
        navigate(`/thanh-toan/${order.id}`, { replace: true })
        return
      }
      toast.success('Đặt hàng thành công!')
      navigate('/dat-hang-thanh-cong', { replace: true, state: { orderId: order.id } })
    },
    // 400 nếu có sản phẩm ngừng bán hoặc không đủ tồn kho, 404 nếu địa chỉ không
    // hợp lệ, và 400/409 nếu mã vừa hết hạn hoặc hết lượt ngay trước khi bấm.
    onError: (err) => toastApiError(err, 'Đặt hàng thất bại'),
    // Đặt xong thì mã đã bị tiêu (BE ghi CouponUsage) — không dọn thì ví voucher
    // và dialog chọn mã còn mời dùng lại mã vừa xài trong suốt 5 phút staleTime.
    // Chạy cả khi lỗi để lý do BE từ chối được thử lại và hiện ngay dưới ô nhập.
    onSettled: () => queryClient.invalidateQueries({ queryKey: couponKeys.all }),
  })

  const handleSubmit = () => {
    if (!selectedAddressId) {
      toast.error('Vui lòng chọn địa chỉ giao hàng')
      return
    }
    orderMutation.mutate({
      addressId: selectedAddressId,
      paymentMethod,
      ...(note.trim() && { note: note.trim() }),
      ...(appliedCode && { couponCode: appliedCode }),
    })
  }

  if (cartPending || addressQuery.isPending) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton width={220} height={48} sx={{ mb: 3 }} />
        <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
          <Skeleton variant="rounded" height={420} sx={{ flex: 2, width: '100%' }} />
          <Skeleton variant="rounded" height={260} sx={{ flex: 1, width: '100%' }} />
        </Box>
      </Container>
    )
  }

  if (cartError || addressQuery.isError) {
    return (
      <Container sx={{ py: 4 }}>
        <QueryErrorAlert
          message="Không tải được thông tin thanh toán."
          onRetry={() => {
            refetch()
            addressQuery.refetch()
          }}
        />
      </Container>
    )
  }

  // Giỏ rỗng thì không có gì để thanh toán — quay về giỏ thay vì hiện form trống
  if (items.length === 0) {
    return <Navigate to="/gio-hang" replace />
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Thanh toán
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2, width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2 }}>
              <Typography sx={{ fontWeight: 800 }}>Địa chỉ giao hàng</Typography>
              <Button component={RouterLink} to="/tai-khoan/dia-chi" size="small">
                Quản lý địa chỉ
              </Button>
            </Box>

            {/* BE nhận addressId từ sổ địa chỉ và tự snapshot vào đơn — không có
                đường nào gửi địa chỉ gõ tay */}
            {addresses.length === 0 ? (
              <Box sx={{ border: '1px dashed', borderColor: 'divider', borderRadius: 3, p: 3, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.secondary', mb: 2 }}>
                  Bạn chưa có địa chỉ nào. Thêm địa chỉ để tiếp tục đặt hàng.
                </Typography>
                <Button component={RouterLink} to="/tai-khoan/dia-chi" variant="contained" sx={{ borderRadius: 999 }}>
                  Thêm địa chỉ
                </Button>
              </Box>
            ) : (
              <RadioGroup value={selectedAddressId ?? ''} onChange={(e) => setAddressId(e.target.value)}>
                {addresses.map((address) => (
                  <Box
                    key={address.id}
                    sx={{
                      border: '1px solid',
                      borderColor: address.id === selectedAddressId ? BRAND.teal : 'divider',
                      borderRadius: 2,
                      px: 1.5,
                      mb: 1.5,
                    }}
                  >
                    <FormControlLabel
                      value={address.id}
                      control={<Radio />}
                      sx={{ flex: 1, py: 1, alignItems: 'flex-start' }}
                      label={
                        <Box sx={{ py: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography sx={{ fontWeight: 700 }}>{address.fullName}</Typography>
                            <Typography sx={{ color: 'text.secondary' }}>· {address.phone}</Typography>
                            {address.isDefault && (
                              <Chip label="Mặc định" size="small" sx={{ bgcolor: BRAND.teal, color: BRAND.ink, fontWeight: 700 }} />
                            )}
                          </Box>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {[address.streetDetail, address.ward, address.district, address.province].join(', ')}
                          </Typography>
                        </Box>
                      }
                    />
                  </Box>
                ))}
              </RadioGroup>
            )}
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Phương thức thanh toán</Typography>
            <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map((value) => {
                const Icon = PAYMENT_METHOD_ICON[value]
                return (
                <Box
                  key={value}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid',
                    borderColor: value === paymentMethod ? BRAND.teal : 'divider',
                    borderRadius: 2,
                    px: 1.5,
                    mb: 1.5,
                  }}
                >
                  <FormControlLabel
                    value={value}
                    control={<Radio />}
                    sx={{ flex: 1, py: 0.5 }}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon sx={{ color: BRAND.teal, fontSize: 22 }} />
                        <Typography>{PAYMENT_METHOD_LABEL[value]}</Typography>
                      </Box>
                    }
                  />
                </Box>
                )
              })}
            </RadioGroup>
          </Box>

          <TextField
            label="Ghi chú (tùy chọn)"
            fullWidth
            multiline
            minRows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Đơn hàng của bạn</Typography>
            {items.map((item) => (
              <CheckoutReviewRow key={item.id} item={item} />
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1, width: '100%', position: { md: 'sticky' }, top: { md: 88 } }}>
          <OrderSummaryCard
            subtotal={subtotal}
            shippingFee={SHIPPING_FEE}
            discount={discount}
            buttonLabel={orderMutation.isPending ? 'Đang đặt hàng...' : 'Đặt hàng'}
            buttonDisabled={orderMutation.isPending || !selectedAddressId}
            onButtonClick={handleSubmit}
          >
            <CouponField
              appliedCode={appliedCode}
              error={couponError}
              isChecking={isChecking}
              onApply={setCouponCode}
              onClear={() => setCouponCode(null)}
            />
          </OrderSummaryCard>
        </Box>
      </Box>
    </Container>
  )
}
