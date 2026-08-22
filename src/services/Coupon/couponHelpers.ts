/**
 * Quy đổi một mã giảm giá sang chữ hiển thị cho khách.
 *
 * Gom về đây vì cùng một mã xuất hiện ở hai chỗ (ô nhập trên trang thanh toán và
 * danh sách chọn mã) — mô tả lệch nhau giữa hai chỗ thì khách tưởng là hai ưu đãi.
 */
import { formatVND } from '../../utils/format'
import type { CustomerCoupon } from './CouponTypes'

/** "Giảm 10%" / "Giảm 200.000₫" — dòng chính của thẻ mã. */
export function formatCouponValue(coupon: CustomerCoupon): string {
  return coupon.type === 'PERCENT' ? `Giảm ${coupon.value}%` : `Giảm ${formatVND(coupon.value)}`
}

/**
 * Các điều kiện kèm theo, nối bằng " · ". Trả chuỗi rỗng khi mã không ràng buộc
 * gì — chỗ gọi chỉ cần kiểm tra chuỗi rỗng thay vì tự ghép lại từng mảnh.
 *
 * maxDiscount cố tình bỏ qua với FIXED: BE không cho đặt trần cho mã tiền cố
 * định, nên hiện nó ở đây là bịa ra một điều kiện không tồn tại.
 */
export function formatCouponConditions(coupon: CustomerCoupon): string {
  const parts: string[] = []

  if (coupon.minOrderValue > 0) parts.push(`Đơn tối thiểu ${formatVND(coupon.minOrderValue)}`)
  if (coupon.type === 'PERCENT' && coupon.maxDiscount !== null) {
    parts.push(`Giảm tối đa ${formatVND(coupon.maxDiscount)}`)
  }

  return parts.join(' · ')
}
