import { useState } from 'react'
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import CompareRoundedIcon from '@mui/icons-material/CompareRounded'
import { CATEGORY_STYLE } from '../../components/Product/categoryStyle'
import ProductSection from '../../components/Home/ProductSection'
import { PRODUCTS } from '../../mocks/products'
import { CATEGORY_DESCRIPTION, CATEGORY_SPECS } from '../../mocks/productSpecs'
import { formatSoldCount, formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import { useWishlist } from '../../context/WishlistContext'
import { useCompare } from '../../context/CompareContext'

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const product = PRODUCTS.find((p) => p.id === productId)

  const [quantity, setQuantity] = useState(1)
  const [tab, setTab] = useState(0)

  const { isWishlisted, toggleWishlist } = useWishlist()
  const { isComparing, toggleCompare } = useCompare()

  if (!product) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
          Không tìm thấy sản phẩm
        </Typography>
        <Button component={RouterLink} to="/san-pham" variant="contained" sx={{ mt: 2 }}>
          Quay lại danh sách sản phẩm
        </Button>
      </Container>
    )
  }

  const style = CATEGORY_STYLE[product.category]
  const Icon = style.icon
  const discountPercent = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0
  const specs = CATEGORY_SPECS[product.category]
  const description = CATEGORY_DESCRIPTION[product.category]
  const wishlisted = isWishlisted(product.id)
  const comparing = isComparing(product.id)

  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)

  const handleAddToCart = () => {
    toast.success(`Đã thêm ${quantity} "${product.name}" vào giỏ hàng`)
  }

  const handleBuyNow = () => {
    toast.success('Đang chuyển đến trang thanh toán...')
    navigate('/thanh-toan')
  }

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to={`/danh-muc/${product.category}`} underline="hover" color="inherit">
          Sản phẩm
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', gap: { xs: 3, md: 5 }, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 1, maxWidth: { md: 440 } }}>
          <Box
            sx={{
              position: 'relative',
              aspectRatio: '1 / 1',
              borderRadius: 4,
              background: style.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ fontSize: 140, color: 'rgba(255,255,255,0.85)' }} />
            {discountPercent > 0 && (
              <Chip label={`-${discountPercent}%`} color="error" sx={{ position: 'absolute', top: 16, left: 16, fontWeight: 700 }} />
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5 }}>
            {[0, 1, 2, 3].map((i) => (
              <Box
                key={i}
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: 2,
                  background: style.gradient,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid',
                  borderColor: i === 0 ? BRAND.teal : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <Icon sx={{ fontSize: 28, color: 'rgba(255,255,255,0.85)' }} />
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          {product.badge && (
            <Chip
              size="small"
              label={product.badge === 'hot' ? 'Hot' : product.badge === 'new' ? 'Mới' : 'Khuyến mãi'}
              color={product.badge === 'new' ? 'info' : 'error'}
              sx={{ fontWeight: 700, mb: 1 }}
            />
          )}
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            {product.name}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.5 }}>
            <StarRoundedIcon sx={{ fontSize: 20, color: '#F5A623' }} />
            <Typography sx={{ fontWeight: 700 }}>{product.rating}</Typography>
            <Typography sx={{ color: 'text.secondary' }}>· Đã bán {formatSoldCount(product.soldCount)}</Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'error.main' }}>
              {formatVND(product.price)}
            </Typography>
            {product.originalPrice && (
              <Typography sx={{ color: 'text.secondary', textDecoration: 'line-through' }}>
                {formatVND(product.originalPrice)}
              </Typography>
            )}
          </Box>

          <Typography sx={{ color: 'text.secondary', mt: 2, maxWidth: 460 }}>{description}</Typography>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>Số lượng</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 999 }}>
              <IconButton size="small" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Giảm số lượng">
                <RemoveRoundedIcon fontSize="small" />
              </IconButton>
              <Typography sx={{ width: 32, textAlign: 'center', fontWeight: 700 }}>{quantity}</Typography>
              <IconButton size="small" onClick={() => setQuantity((q) => q + 1)} aria-label="Tăng số lượng">
                <AddRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 3, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              size="large"
              startIcon={<ShoppingCartOutlinedIcon />}
              onClick={handleAddToCart}
              sx={{ borderRadius: 999, px: 3, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}
            >
              Thêm vào giỏ
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={handleBuyNow}
              sx={{ borderRadius: 999, px: 4, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}
            >
              Mua ngay
            </Button>
            <IconButton
              size="large"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label={wishlisted ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '50%' }}
            >
              {wishlisted ? (
                <FavoriteRoundedIcon sx={{ color: 'error.main' }} />
              ) : (
                <FavoriteBorderRoundedIcon />
              )}
            </IconButton>
            <IconButton
              size="large"
              onClick={() => toggleCompare(product)}
              aria-label={comparing ? 'Bỏ so sánh' : 'Thêm vào so sánh'}
              sx={{
                border: '1px solid',
                borderColor: comparing ? BRAND.teal : 'divider',
                borderRadius: '50%',
                bgcolor: comparing ? BRAND.teal : 'transparent',
                '&:hover': { bgcolor: comparing ? BRAND.teal : undefined },
              }}
            >
              <CompareRoundedIcon sx={{ color: comparing ? '#fff' : 'text.primary' }} />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 3, bgcolor: BRAND.paper, borderRadius: 3, p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LocalShippingRoundedIcon sx={{ color: BRAND.teal, fontSize: 20 }} />
              <Typography variant="body2">Miễn phí vận chuyển cho đơn từ 500.000₫</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <VerifiedRoundedIcon sx={{ color: BRAND.teal, fontSize: 20 }} />
              <Typography variant="body2">Hàng chính hãng 100%, đầy đủ hóa đơn</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AutorenewRoundedIcon sx={{ color: BRAND.teal, fontSize: 20 }} />
              <Typography variant="body2">Đổi trả miễn phí trong 7 ngày</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mt: 6 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tab label="Thông số kỹ thuật" />
          <Tab label="Mô tả sản phẩm" />
        </Tabs>

        {tab === 0 && (
          <Box sx={{ py: 3, maxWidth: 640 }}>
            {specs.map((spec) => (
              <Box
                key={spec.label}
                sx={{ display: 'flex', py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}
              >
                <Typography sx={{ width: 180, color: 'text.secondary', flexShrink: 0 }}>{spec.label}</Typography>
                <Typography sx={{ fontWeight: 600 }}>{spec.value}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ py: 3, maxWidth: 640 }}>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8 }}>{description}</Typography>
          </Box>
        )}
      </Box>

      {related.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <ProductSection title="Sản phẩm liên quan" products={related} />
        </Box>
      )}
    </Container>
  )
}
