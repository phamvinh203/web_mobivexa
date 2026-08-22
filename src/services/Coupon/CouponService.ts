/**
 * Coupon API — nhánh khách hàng của be_mobivexa/src/routes/coupon.route.ts
 *
 *   getMyCoupons   GET  /coupons          200
 *   previewCoupon  POST /coupons/preview  200  (kể cả khi mã không hợp lệ)
 *
 * Cả hai đều cần đăng nhập.
 */
import axiosInstance from '../../config/axiosInstance'
import type { CouponListResponse, PreviewCouponPayload, PreviewCouponResponse } from './CouponTypes'

export const couponKeys = {
  all: ['coupons'] as const,
  mine: ['coupons', 'mine'] as const,
  /**
   * Kết quả thử mã phụ thuộc CẢ mã lẫn giỏ hàng, nên cả hai phải nằm trong key:
   * đổi số lượng trong giỏ là số tiền giảm cũ hết đúng, mà một key chỉ theo mã
   * thì cache vẫn trả về con số cũ.
   */
  preview: (code: string, cartSignature: string) =>
    ['coupons', 'preview', code, cartSignature] as const,
}

/** Mã đang chạy còn lượt dùng, kèm cờ `used` cho mã khách đã dùng rồi. */
export async function getMyCoupons(): Promise<CouponListResponse> {
  const { data } = await axiosInstance.get<CouponListResponse>('/coupons')
  return data
}

/**
 * Thử mã trên giỏ hiện tại. KHÔNG ném lỗi khi mã sai — đọc `valid`/`reason`.
 * 429 nếu thử quá 20 lần/phút.
 */
export async function previewCoupon(payload: PreviewCouponPayload): Promise<PreviewCouponResponse> {
  const { data } = await axiosInstance.post<PreviewCouponResponse>('/coupons/preview', payload)
  return data
}
