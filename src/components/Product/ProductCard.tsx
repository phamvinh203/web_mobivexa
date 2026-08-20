import { Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import CompareRoundedIcon from '@mui/icons-material/CompareRounded'
import type { Product } from '../../mocks/products'
import { formatSoldCount, formatVND } from '../../utils/format'
import { CATEGORY_STYLE } from './categoryStyle'
import { useWishlist } from '../../context/WishlistContext'
import { useCompare } from '../../context/CompareContext'
import { BRAND } from '../../config/brand'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const style = CATEGORY_STYLE[product.category]
  const Icon = style.icon
  const discountPercent = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0

  const { isWishlisted, toggleWishlist } = useWishlist()
  const { isComparing, toggleCompare } = useCompare()
  const wishlisted = isWishlisted(product.id)
  const comparing = isComparing(product.id)

  const handleAddToCart = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    toast.success(`Đã thêm "${product.name}" vào giỏ hàng`)
  }

  const handleToggleWishlist = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    toggleWishlist(product.id, product.name)
  }

  const handleToggleCompare = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    toggleCompare(product)
  }

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: '#fff',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
      }}
    >
      <RouterLink
        to={`/san-pham/${product.id}`}
        aria-label={product.name}
        style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      />

      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', background: style.gradient }}>
        <Icon sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 64, color: 'rgba(255,255,255,0.85)' }} />

        <Box sx={{ position: 'absolute', top: 8, left: 8, display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
          {discountPercent > 0 && <Chip label={`-${discountPercent}%`} size="small" color="error" sx={{ fontWeight: 700 }} />}
          {product.badge === 'new' && <Chip label="Mới" size="small" color="info" sx={{ fontWeight: 700 }} />}
          {product.badge === 'hot' && (
            <Chip label="Hot" size="small" sx={{ fontWeight: 700, bgcolor: '#fff', color: 'error.main' }} />
          )}
        </Box>

        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={handleToggleWishlist}
            sx={{ bgcolor: '#fff', boxShadow: 2, '&:hover': { bgcolor: '#fff' } }}
            aria-label={wishlisted ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          >
            {wishlisted ? (
              <FavoriteRoundedIcon fontSize="small" sx={{ color: 'error.main' }} />
            ) : (
              <FavoriteBorderRoundedIcon fontSize="small" />
            )}
          </IconButton>
          <IconButton
            size="small"
            onClick={handleToggleCompare}
            sx={{
              bgcolor: comparing ? BRAND.teal : '#fff',
              boxShadow: 2,
              '&:hover': { bgcolor: comparing ? BRAND.teal : '#fff' },
            }}
            aria-label={comparing ? 'Bỏ so sánh' : 'Thêm vào so sánh'}
          >
            <CompareRoundedIcon fontSize="small" sx={{ color: comparing ? '#fff' : 'text.primary' }} />
          </IconButton>
        </Box>

        <IconButton
          size="small"
          onClick={handleAddToCart}
          sx={{ position: 'absolute', bottom: 8, right: 8, zIndex: 2, bgcolor: '#fff', boxShadow: 2, '&:hover': { bgcolor: '#fff' } }}
          aria-label="Thêm vào giỏ hàng"
        >
          <ShoppingCartOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ p: 1.5 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            minHeight: 40,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          <Typography sx={{ fontWeight: 800, color: 'error.main' }}>{formatVND(product.price)}</Typography>
          {product.originalPrice && (
            <Typography variant="caption" sx={{ color: 'text.secondary', textDecoration: 'line-through' }}>
              {formatVND(product.originalPrice)}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
          <StarRoundedIcon sx={{ fontSize: 16, color: '#F5A623' }} />
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {product.rating} · Đã bán {formatSoldCount(product.soldCount)}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
