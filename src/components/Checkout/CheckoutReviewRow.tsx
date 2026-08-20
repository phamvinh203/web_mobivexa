import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { Product } from '../../mocks/products'
import { formatVND } from '../../utils/format'
import { CATEGORY_STYLE } from '../Product/categoryStyle'

interface CheckoutReviewRowProps {
  product: Product
  quantity: number
}

export default function CheckoutReviewRow({ product, quantity }: CheckoutReviewRowProps) {
  const style = CATEGORY_STYLE[product.category]
  const Icon = style.icon

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: 2,
          background: style.gradient,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon sx={{ fontSize: 26, color: 'rgba(255,255,255,0.85)' }} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {formatVND(product.price)} x {quantity}
        </Typography>
      </Box>

      <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>{formatVND(product.price * quantity)}</Typography>
    </Box>
  )
}
