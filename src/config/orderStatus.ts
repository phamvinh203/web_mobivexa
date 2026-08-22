import type { ChipProps } from '@mui/material/Chip'
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../services/Order/OrderTypes'

/** Nhãn + màu cho enum OrderStatus của BE (PENDING…CANCELLED). */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; color: ChipProps['color'] }> = {
  PENDING: { label: 'Chờ xác nhận', color: 'default' },
  CONFIRMED: { label: 'Đã xác nhận', color: 'info' },
  SHIPPING: { label: 'Đang giao', color: 'info' },
  DELIVERED: { label: 'Đã giao', color: 'success' },
  CANCELLED: { label: 'Đã hủy', color: 'error' },
}

/**
 * Các bước trên thanh tiến trình. CANCELLED không nằm trong luồng nên hiện riêng.
 * Nhãn lấy từ ORDER_STATUS_CONFIG để khỏi phải sửa hai nơi cho cùng một chữ.
 */
export const ORDER_STEPS = ['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED'] as const

export function orderStepIndex(status: OrderStatus): number {
  return (ORDER_STEPS as readonly OrderStatus[]).indexOf(status)
}

/**
 * Soi gương VALID_TRANSITIONS trong be_mobivexa/src/services/order.service.ts —
 * chỉ 3 trạng thái này huỷ được, còn lại BE trả 400.
 */
export function canCancelOrder(status: OrderStatus): boolean {
  return status === 'PENDING' || status === 'CONFIRMED' || status === 'SHIPPING'
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng (COD)',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng (QR)',
}

/**
 * Đơn còn quay lại màn QR được không. Mirror điều kiện 400 của getPaymentInfo
 * (xem be_mobivexa/src/services/payment.service.ts:214) — để cạnh canCancelOrder
 * thay vì nằm rải trong JSX, nếu không người sửa quy tắc sẽ không thấy nó.
 */
export function canResumePayment(order: {
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
}): boolean {
  return (
    order.paymentMethod === 'BANK_TRANSFER' &&
    order.paymentStatus === 'UNPAID' &&
    order.status !== 'CANCELLED'
  )
}

/**
 * BE chưa có biểu phí vận chuyển: createOrder luôn đặt shippingFee = 0 và
 * total = subtotal. Hiển thị phí ở FE sẽ lệch với số tiền khách thực trả.
 * Sửa ở đây khi BE có biểu phí — cả giỏ hàng lẫn thanh toán đều đọc hằng này.
 */
export const SHIPPING_FEE = 0

export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, { label: string; color: ChipProps['color'] }> = {
  UNPAID: { label: 'Chưa thanh toán', color: 'default' },
  PAID: { label: 'Đã thanh toán', color: 'success' },
  REFUNDED: { label: 'Đã hoàn tiền', color: 'warning' },
}
