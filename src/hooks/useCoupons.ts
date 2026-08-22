import { useQuery } from '@tanstack/react-query'
import { couponKeys, getMyCoupons, previewCoupon } from '../services/Coupon/CouponService'
import type { PreviewCouponResponse } from '../services/Coupon/CouponTypes'
import type { CartItem } from '../services/Cart/CartTypes'
import { getApiErrorMessage } from '../utils/apiError'

/** Mã đang chạy của cửa hàng. Ví voucher và dialog chọn mã chia nhau một request. */
export function useMyCoupons() {
  return useQuery({ queryKey: couponKeys.mine, queryFn: getMyCoupons })
}

/**
 * Chữ ký của giỏ: đổi món hoặc đổi số lượng là chữ ký đổi, kéo theo query key
 * đổi và mã được thử lại. Chỉ lấy variantId + quantity vì đó đúng là hai thứ BE
 * dùng để tính subtotal — thêm giá vào là mỗi lần cửa hàng sửa giá lại thử mã lại.
 */
function cartSignature(items: CartItem[]): string {
  return items.map((item) => `${item.variantId}:${item.quantity}`).join(',')
}

interface CouponPreviewResult {
  /** undefined khi chưa nhập mã hoặc đang thử mã lần đầu. */
  preview: PreviewCouponResponse | undefined
  /** Số tiền giảm ĐANG có hiệu lực, 0 nếu mã hỏng hoặc chưa nhập. */
  discount: number
  /** Mã đã được BE xác nhận — null khi mã hỏng, dùng để quyết định hiện chip. */
  appliedCode: string | null
  /** Lý do mã không dùng được (từ BE), hoặc lỗi mạng/429. */
  error: string | null
  isChecking: boolean
}

/**
 * Thử mã trên giỏ hiện tại.
 *
 * Là QUERY chứ không phải mutation: kết quả là một hàm thuần của (mã, giỏ) và
 * endpoint không đổi trạng thái gì bên BE. Nhờ vậy giỏ đổi thì số tiền giảm tự
 * tính lại, thay vì đóng băng trong state của trang rồi lệch với tạm tính.
 */
export function useCouponPreview(code: string | null, items: CartItem[]): CouponPreviewResult {
  const { data, error, isFetching } = useQuery({
    queryKey: couponKeys.preview(code ?? '', cartSignature(items)),
    queryFn: () => previewCoupon({ code: code! }),
    enabled: code !== null,
    // Không retry: mã sai vẫn trả 200 nên lỗi ở đây là 429 hoặc mạng hỏng — thử
    // lại 3 lần trên một endpoint chặn 20 lượt/phút là tự khoá mình.
    retry: false,
  })

  return {
    preview: data,
    discount: data?.valid ? data.discount : 0,
    appliedCode: data?.valid ? code : null,
    error: error
      ? getApiErrorMessage(error, 'Không kiểm tra được mã giảm giá')
      : data && !data.valid
        ? data.reason ?? 'Mã giảm giá không dùng được'
        : null,
    isChecking: isFetching,
  }
}
