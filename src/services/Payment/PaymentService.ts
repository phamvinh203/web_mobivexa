/**
 * Payment API — phần khách hàng của be_mobivexa/src/routes/payment.route.ts
 *
 *   getPaymentInfo    GET /orders/:id/payment         200   qrLimiter
 *   getPaymentStatus  GET /orders/:id/payment/status  200   không rate limit
 *
 * Không khai: POST /webhooks/sepay (SePay gọi vào server) và /api/admin/payment/*.
 */
import axiosInstance from '../../config/axiosInstance'
import type { PaymentInfoResponse, PaymentStatusResponse } from './PaymentTypes'

export const paymentKeys = {
  all: ['payment'] as const,
  info: (orderId: string) => ['payment', 'info', orderId] as const,
  status: (orderId: string) => ['payment', 'status', orderId] as const,
}

/**
 * Thông tin chuyển khoản + ảnh QR VietQR. Chỉ hợp lệ với đơn BANK_TRANSFER chưa
 * thanh toán (400 nếu là COD hoặc đã trả). Có rate limit — gọi một lần khi mở
 * màn hình QR, đừng để trong dependency thay đổi liên tục.
 */
export async function getPaymentInfo(orderId: string): Promise<PaymentInfoResponse> {
  const { data } = await axiosInstance.get<PaymentInfoResponse>(`/orders/${orderId}/payment`)
  return data
}

/**
 * Trạng thái thanh toán để polling trong lúc chờ khách chuyển khoản. Dùng với
 * TanStack Query thì đặt `refetchInterval` và tắt khi `isPaid`:
 *
 *   refetchInterval: (query) => (query.state.data?.isPaid ? false : 3000)
 */
export async function getPaymentStatus(orderId: string): Promise<PaymentStatusResponse> {
  const { data } = await axiosInstance.get<PaymentStatusResponse>(`/orders/${orderId}/payment/status`)
  return data
}
