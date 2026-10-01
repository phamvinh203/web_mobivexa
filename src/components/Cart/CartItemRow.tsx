import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import ProductThumb from '../common/ProductThumb'
import QuantityStepper from '../common/QuantityStepper'
import type { CartItem } from '../../services/Cart/CartTypes'
import { formatVariantSpecs, getVariantImageUrl } from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'
import { productPath } from '../../config/routes'

const THUMB_SIZE = 84

interface CartItemRowProps {
  item: CartItem
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  /** Khoá nút trong lúc mutation đang chạy để tránh bấm dồn. */
  disabled?: boolean
}

export default function CartItemRow({ item, onQuantityChange, onRemove, disabled }: CartItemRowProps) {
  const { variant, quantity } = item
  const { product } = variant
  const price = Number(variant.salePrice)
  const imageUrl = getVariantImageUrl(variant)
  const specs = formatVariantSpecs(variant)
  const productLink = productPath(product.slug)

  return (
    <Box sx={{ display: 'flex', gap: 2, py: 2.5, borderBottom: '1px solid', borderColor: 'divider', opacity: disabled ? 0.6 : 1 }}>
      <Box component={RouterLink} to={productLink} sx={{ flexShrink: 0 }}>
        <ProductThumb url={imageUrl} alt={product.name} size={THUMB_SIZE} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component={RouterLink}
          to={productLink}
          sx={{ fontWeight: 700, textDecoration: 'none', color: 'text.primary', '&:hover': { color: 'primary.main' } }}
        >
          {product.name}
        </Typography>

        {specs && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            {specs}
          </Typography>
        )}

        <Typography sx={{ color: 'error.main', fontWeight: 800, mt: 0.5 }}>{formatVND(price)}</Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
          <QuantityStepper value={quantity} max={variant.stock} onChange={onQuantityChange} disabled={disabled} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ fontWeight: 800 }}>{formatVND(price * quantity)}</Typography>
            <IconButton size="small" disabled={disabled} onClick={onRemove} aria-label="Xóa sản phẩm">
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {quantity >= variant.stock && (
          <Typography variant="caption" sx={{ color: 'warning.main', display: 'block', mt: 0.5 }}>
            Chỉ còn {variant.stock} sản phẩm
          </Typography>
        )}
      </Box>
    </Box>
  )
}
