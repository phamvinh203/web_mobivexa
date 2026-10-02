import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import FavoriteButton from './FavoriteButton'
import CompareButton from './CompareButton'
import type { ProductCardItem } from '../../services/Product/ProductTypes'
import {
  cloudinaryThumb,
  getCoverImageUrl,
  getDisplayPrice,
  getDisplayVariant,
  getTotalStock,
} from '../../services/Product/productHelpers'
import { useAddToCart } from '../../hooks/useCart'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import { productPath } from '../../config/routes'

/** Ô ảnh rộng ~200px; xin Cloudinary bản 400px cho màn hình retina. */
const THUMB_WIDTH = 400

/** Nút tròn nổi trên ảnh. Nằm trên link phủ kín card nên phải có zIndex riêng. */
const FLOAT_BUTTON_SX = {
  position: 'absolute',
  zIndex: 2,
  bgcolor: '#fff',
  boxShadow: 2,
  '&:hover': { bgcolor: '#fff' },
} as const

interface ProductCardProps {
  product: ProductCardItem
}

export default function ProductCard({ product }: ProductCardProps) {
  const price = getDisplayPrice(product)
  const coverUrl = getCoverImageUrl(product)
  const outOfStock = getTotalStock(product) === 0
  const { addToCart, isPending } = useAddToCart()

  // Card chỉ hiện một giá — thêm đúng phiên bản đang được hiển thị (rẻ nhất).
  // Muốn chọn phiên bản khác thì vào trang chi tiết.
  const handleAddToCart = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    const variant = getDisplayVariant(product)
    if (variant) void addToCart(variant.id)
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
        to={productPath(product.slug)}
        aria-label={product.name}
        style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      />

      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', bgcolor: BRAND.paper }}>
        {coverUrl ? (
          <Box
            component="img"
            src={cloudinaryThumb(coverUrl, THUMB_WIDTH)}
            alt={product.name}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        ) : (
          <ImageNotSupportedOutlinedIcon
            sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 48, color: 'text.disabled' }}
          />
        )}

        <Box sx={{ position: 'absolute', top: 8, left: 8, display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
          {price && price.discountPercent > 0 && (
            <Chip label={`-${price.discountPercent}%`} size="small" color="error" sx={{ fontWeight: 700 }} />
          )}
          {product.isFeatured && (
            <Chip label="Nổi bật" size="small" sx={{ fontWeight: 700, bgcolor: BRAND.teal, color: BRAND.ink }} />
          )}
        </Box>

        {outOfStock && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,.7)',
              fontWeight: 700,
              color: 'text.secondary',
            }}
          >
            Hết hàng
          </Box>
        )}

        {/* Góc trên phải: chừa góc trên trái cho chip giảm giá / nổi bật */}
        <FavoriteButton productId={product.id} sx={{ ...FLOAT_BUTTON_SX, top: 8, right: 8 }} />

        <CompareButton product={product} sx={{ ...FLOAT_BUTTON_SX, bottom: 8, left: 8 }} />

        <IconButton
          size="small"
          onClick={handleAddToCart}
          disabled={outOfStock || isPending}
          sx={{ ...FLOAT_BUTTON_SX, bottom: 8, right: 8 }}
          aria-label="Thêm vào giỏ hàng"
        >
          <ShoppingCartOutlinedIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ p: 1.5 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          {product.brand.name}
        </Typography>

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

        {/* Sản phẩm không có phiên bản nào thì BE vẫn trả về, nên phải chịu được price = null */}
        {price ? (
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 800, color: 'error.main' }}>
              {formatVND(price.salePrice)}
            </Typography>
            {price.discountPercent > 0 && (
              <Typography variant="caption" sx={{ color: 'text.secondary', textDecoration: 'line-through' }}>
                {formatVND(price.originalPrice)}
              </Typography>
            )}
          </Box>
        ) : (
          <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
            Chưa có giá
          </Typography>
        )}
      </Box>
    </Box>
  )
}
