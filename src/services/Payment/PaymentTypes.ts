/**
 * Types cho 2 endpoint KHÁCH HÀNG trong be_mobivexa/src/routes/payment.route.ts
 *
 * Không khai:
 *   - POST /webhooks/sepay  — SePay gọi vào server, không phải FE gọi
 *   - /api/admin/payment/*  — stats, sổ giao dịch, đối soát, sync
 */
import type { OrderStatus, PaymentStatus } from '../Order/OrderTypes'

// ─── GET /orders/:id/payment → 200 ────────────────────────────────────────────

/**
 * Response TRẢ THẲNG object, không bọc trong key nào.
 *
 * Chỉ dùng được cho đơn BANK_TRANSFER và chưa thanh toán:
 *   - 400 nếu đơn dùng COD
 *   - 400 nếu đơn đã PAID
 *   - 404 nếu đơn không phải của mình
 * Có rate limit riêng (qrLimiter) nên đừng gọi trong vòng lặp.
 */
export interface PaymentInfoResponse {
  bankId: string
  accountNo: string
  accountName: string
  /** Số tiền đã ép về number ở BE — khác các field Decimal khác. */
  amount: number
  /** Nội dung chuyển khoản = orderCode. Sai nội dung thì webhook không khớp được đơn. */
  content: string
  /** Ảnh QR VietQR dựng sẵn, gắn thẳng vào <img src>. */
  qrUrl: string
}

// ─── GET /orders/:id/payment/status → 200 ─────────────────────────────────────

/**
 * Endpoint nhẹ, KHÔNG rate limit — BE làm riêng để FE polling mỗi 2-3 giây
 * trong lúc hiện QR. Cũng trả thẳng object, không bọc.
 */
export interface PaymentStatusResponse {
  orderId: string
  orderCode: string
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  paidAt: string | null
  /** Rút gọn của paymentStatus === 'PAID' — dùng nó làm điều kiện dừng polling. */
  isPaid: boolean
}
