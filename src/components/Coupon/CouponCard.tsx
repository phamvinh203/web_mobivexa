import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import { formatCouponConditions, formatCouponValue } from '../../services/Coupon/couponHelpers'
import type { CustomerCoupon } from '../../services/Coupon/CouponTypes'
import { formatDate } from '../../utils/format'
import { BRAND } from '../../config/brand'

interface CouponCardProps {
  coupon: CustomerCoupon
  /** Viền nhấn — dialog dùng để đánh dấu mã đang áp. */
  highlighted?: boolean
  /** Nút bên phải: "Áp dụng" ở trang thanh toán, "Sao chép" ở ví voucher. */
  action: ReactNode
}

/**
 * Thẻ mã giảm giá dùng chung cho dialog chọn mã và trang ví voucher.
 *
 * Chỉ phần nút là khác nhau giữa hai chỗ, nên nó vào slot `action` — phần mô tả
 * mã thì phải giống hệt, mô tả lệch nhau giữa hai màn là khách tưởng hai ưu đãi.
 */
export default function CouponCard({ coupon, highlighted, action }: CouponCardProps) {
  const conditions = formatCouponConditions(coupon)

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        border: '1px solid',
        borderColor: highlighted ? BRAND.teal : 'divider',
        borderRadius: 2,
        p: 1.5,
        // Mã đã dùng vẫn hiện (BE cố ý trả về) nhưng làm mờ đi
        opacity: coupon.used ? 0.55 : 1,
      }}
    >
      <LocalOfferRoundedIcon sx={{ color: BRAND.teal, flexShrink: 0 }} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography sx={{ fontWeight: 800 }}>{formatCouponValue(coupon)}</Typography>
          <Chip label={coupon.code} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
          {coupon.used && <Chip label="Đã dùng" size="small" />}
        </Box>

        {coupon.description && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {coupon.description}
          </Typography>
        )}

        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          {conditions && `${conditions} · `}HSD {formatDate(coupon.endsAt)}
        </Typography>
      </Box>

      <Box sx={{ flexShrink: 0 }}>{action}</Box>
    </Box>
  )
}
