import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import CouponCard from './CouponCard'
import EmptyState from '../common/EmptyState'
import QueryErrorAlert from '../common/QueryErrorAlert'
import { useMyCoupons } from '../../hooks/useCoupons'
import type { CustomerCoupon } from '../../services/Coupon/CouponTypes'

interface CouponListProps {
  /** Viền nhấn cho mã này (mã đang áp ở trang thanh toán). */
  highlightedCode?: string | null
  /** Nút riêng của từng chỗ gọi — phần duy nhất khác nhau giữa ví và dialog chọn mã. */
  renderAction: (coupon: CustomerCoupon) => ReactNode
}

/**
 * Danh sách mã đang chạy kèm ba trạng thái tải/lỗi/rỗng.
 *
 * Tách khỏi dialog vì trang ví voucher cần đúng danh sách đó — cùng query key
 * nên hai nơi chia nhau một request, mở dialog ngay sau khi xem ví không gọi lại.
 */
export default function CouponList({ highlightedCode, renderAction }: CouponListProps) {
  const { data, isPending, isError, refetch } = useMyCoupons()

  if (isError) {
    return <QueryErrorAlert message="Không tải được danh sách mã giảm giá." onRetry={refetch} />
  }

  if (isPending) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={88} />
        ))}
      </Box>
    )
  }

  if (data.coupons.length === 0) {
    return (
      <EmptyState
        compact
        icon={LocalOfferRoundedIcon}
        title="Chưa có mã giảm giá"
        description="Hiện chưa có chương trình khuyến mãi nào đang chạy."
      />
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {data.coupons.map((coupon) => (
        <CouponCard
          key={coupon.id}
          coupon={coupon}
          highlighted={coupon.code === highlightedCode}
          action={renderAction(coupon)}
        />
      ))}
    </Box>
  )
}
