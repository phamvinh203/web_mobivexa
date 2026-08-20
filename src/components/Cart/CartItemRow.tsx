import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import type { Product } from '../../mocks/products'
import { formatVND } from '../../utils/format'
import { CATEGORY_STYLE } from '../Product/categoryStyle'

interface CartItemRowProps {
  product: Product
  quantity: number
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

export default function CartItemRow({ product, quantity, onQuantityChange, onRemove }: CartItemRowProps) {
  const style = CATEGORY_STYLE[product.category]
  const Icon = style.icon

  return (
    <Box sx={{ display: 'flex', gap: 2, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box
        component={RouterLink}
        to={`/san-pham/${product.id}`}
        sx={{
          width: 84,
          height: 84,
          borderRadius: 2,
          background: style.gradient,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon sx={{ fontSize: 36, color: 'rgba(255,255,255,0.85)' }} />
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component={RouterLink}
          to={`/san-pham/${product.id}`}
          sx={{ fontWeight: 700, textDecoration: 'none', color: 'text.primary', '&:hover': { color: 'primary.main' } }}
        >
          {product.name}
        </Typography>
        <Typography sx={{ color: 'error.main', fontWeight: 800, mt: 0.5 }}>{formatVND(product.price)}</Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 999 }}>
            <IconButton size="small" onClick={() => onQuantityChange(Math.max(1, quantity - 1))} aria-label="Giảm số lượng">
              <RemoveRoundedIcon fontSize="small" />
            </IconButton>
            <Typography sx={{ width: 28, textAlign: 'center', fontWeight: 700 }}>{quantity}</Typography>
            <IconButton size="small" onClick={() => onQuantityChange(quantity + 1)} aria-label="Tăng số lượng">
              <AddRoundedIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ fontWeight: 800 }}>{formatVND(product.price * quantity)}</Typography>
            <IconButton size="small" onClick={onRemove} aria-label="Xóa sản phẩm" color="default">
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
