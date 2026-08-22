import Button from '@mui/material/Button'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import AccountLayout from '../../components/Account/AccountLayout'
import CouponList from '../../components/Coupon/CouponList'
import { copyToClipboard } from '../../utils/clipboard'

/**
 * Ví voucher: xem trước các mã đang chạy, mã áp thật vẫn ở trang thanh toán —
 * chỉ ở đó mới có giỏ hàng để BE tính ra số tiền giảm.
 *
 * Vì vậy nút ở đây là SAO CHÉP chứ không phải "Áp dụng": bấm áp dụng ở màn này
 * rồi bị đưa sang trang thanh toán là hứa một thao tác mà giỏ có thể đang rỗng.
 */
export default function VoucherPage() {
  return (
    <AccountLayout
      title="Ví voucher"
      description="Mã giảm giá đang áp dụng. Nhập mã ở bước thanh toán để được giảm."
    >
      <CouponList
        renderAction={(coupon) => (
          <Button
            size="small"
            variant="outlined"
            startIcon={<ContentCopyRoundedIcon />}
            disabled={coupon.used}
            onClick={() => void copyToClipboard(coupon.code, 'mã giảm giá')}
            sx={{ borderRadius: 999 }}
          >
            Sao chép
          </Button>
        )}
      />
    </AccountLayout>
  )
}
