/**
 * Types cho 2 endpoint KHÁCH HÀNG trong be_mobivexa/src/routes/coupon.route.ts.
 * Cả hai đều nằm sau `authenticate`.
 *
 * Nhánh admin (/api/admin/coupons) cố tình không khai — FE này là storefront.
 */
import type { CreateOrderItemInput } from '../Order/OrderTypes'

/** PERCENT giảm theo %, FIXED giảm số tiền cố định. */
export type CouponType = 'PERCENT' | 'FIXED'

/**
 * CẨN THẬN: tiền ở module này là NUMBER, không phải chuỗi như `Money` của sản
 * phẩm và đơn hàng — serializeCoupon() bên BE đã ép Decimal về number trước khi
 * trả. Đừng đem type Money vào đây rồi cộng nhầm bằng phép nối chuỗi.
 */
export interface CustomerCoupon {
  id: string
  code: string
  description: string | null
  type: CouponType
  /** PERCENT: 1..100. FIXED: số tiền VNĐ. */
  value: number
  /** Trần giảm, CHỈ có nghĩa với PERCENT. null = không giới hạn. */
  maxDiscount: number | null
  /** 0 nghĩa là không yêu cầu giá trị đơn tối thiểu. */
  minOrderValue: number
  endsAt: string
  /**
   * Mỗi khách chỉ dùng được một lần cho mỗi mã. BE vẫn TRẢ VỀ mã đã dùng kèm cờ
   * này thay vì giấu đi, để FE làm mờ kèm lý do — biến mất khỏi danh sách thì
   * khách không hiểu vì sao.
   */
  used: boolean
}

// ─── GET /coupons → 200 ───────────────────────────────────────────────────────

/**
 * Chỉ mã ĐANG CHẠY và chưa hết lượt, sắp theo endsAt tăng dần (sắp hết hạn lên
 * trước). Không phân trang — BE cố ý trả trọn danh sách.
 */
export interface CouponListResponse {
  coupons: CustomerCoupon[]
}

// ─── POST /coupons/preview → 200 ──────────────────────────────────────────────

/**
 * LUÔN 200, kể cả khi mã sai: đọc `valid` chứ đừng bắt lỗi theo status. Mã hỏng
 * thì `reason` là câu giải thích đã viết sẵn tiếng Việt của BE, hiện thẳng được.
 *
 * subtotal do SERVER tự tính từ giỏ, không nhận từ client — nên nó là con số
 * thật của đơn sắp đặt.
 */
export interface PreviewCouponResponse {
  valid: boolean
  subtotal: number
  /** 0 khi valid = false. */
  discount: number
  total: number
  /** Chỉ có khi valid = false. Đây là body 200 chưa qua kiểm tra kiểu — vẫn nên có nhánh dự phòng. */
  reason?: string
}

/**
 * Bỏ trống `items` thì BE lấy nguyên giỏ hàng — đúng bộ hàng mà createOrder sẽ
 * đặt khi cũng bỏ trống `items`. Chỉ truyền khi đặt lẻ một phần giỏ, nếu không
 * preview và đặt hàng sẽ tính trên hai giỏ khác nhau. FE hiện luôn bỏ trống.
 *
 * Endpoint bị chặn 20 lượt/phút (couponPreviewLimiter) vì nó là cỗ máy dò mã —
 * đừng gọi theo từng ký tự gõ vào, chỉ gọi khi khách bấm áp dụng.
 */
export interface PreviewCouponPayload {
  code: string
  items?: CreateOrderItemInput[]
}
