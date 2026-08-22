import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ProductThumb from '../common/ProductThumb'
import type { OrderItem } from '../../services/Order/OrderTypes'
import { formatVariantSpecs, getVariantImageUrl } from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'

/**
 * Dòng hàng của ĐƠN, không phải của giỏ — tên và giá là snapshot lúc đặt, chỉ
 * ảnh là join sang phiên bản. Phiên bản đã bị xoá thì rơi về ô ảnh dự phòng và
 * cũng không link sang trang chi tiết được.
 */
export default function OrderItemRow({ item }: { item: OrderItem }) {
  const specs = formatVariantSpecs(item)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <ProductThumb url={getVariantImageUrl(item.variant)} alt={item.productName} size={56} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{item.productName}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {specs ? `${specs} · ` : ''}
          {item.sku}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {formatVND(item.unitPrice)} x {item.quantity}
        </Typography>
      </Box>

      <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>{formatVND(item.subtotal)}</Typography>
    </Box>
  )
}
