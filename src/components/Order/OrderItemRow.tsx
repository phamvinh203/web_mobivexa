import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { OrderItem } from '../../services/Order/OrderTypes'
import { formatVariantSpecs } from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'

/**
 * Dòng hàng của ĐƠN, không phải của giỏ — đơn lưu snapshot (productName, sku,
 * unitPrice) chứ không join sang sản phẩm, nên không có ảnh và không link được
 * sang trang chi tiết khi phiên bản đã bị xoá.
 */
export default function OrderItemRow({ item }: { item: OrderItem }) {
  const specs = formatVariantSpecs(item)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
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
