import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ProductThumb from '../common/ProductThumb'
import type { CartItem } from '../../services/Cart/CartTypes'
import { formatVariantSpecs, getVariantImageUrl } from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'

const THUMB_SIZE = 56

export default function CheckoutReviewRow({ item }: { item: CartItem }) {
  const { variant, quantity } = item
  const price = Number(variant.salePrice)
  const imageUrl = getVariantImageUrl(variant)
  const specs = formatVariantSpecs(variant)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <ProductThumb url={imageUrl} alt={variant.product.name} size={THUMB_SIZE} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {variant.product.name}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {specs ? `${specs} · ` : ''}
          {formatVND(price)} x {quantity}
        </Typography>
      </Box>

      <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>{formatVND(price * quantity)}</Typography>
    </Box>
  )
}
