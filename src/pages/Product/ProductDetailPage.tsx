import { lazy, Suspense, useState } from 'react'
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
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
import Skeleton from '@mui/material/Skeleton'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import ProductSection from '../../components/Home/ProductSection'
import ProductReviews from '../../components/Review/ProductReviews'
import ScrollRow from '../../components/common/ScrollRow'
import FavoriteButton from '../../components/Product/FavoriteButton'
import CompareButton from '../../components/Product/CompareButton'
import { getProducts, productDetailQuery, productKeys } from '../../services/Product/ProductService'
import type { ProductDetail, ProductVariant } from '../../services/Product/ProductTypes'
import {
  cloudinaryThumb,
  getActiveVariants,
  getDisplayVariant,
  getVariantPrice,
} from '../../services/Product/productHelpers'
import { getProductReviewSummary, reviewKeys } from '../../services/Review/ReviewService'
import { useAddToCart } from '../../hooks/useCart'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

// Kéo theo DOMPurify (~11KB gzip) mà chỉ dùng ở tab mô tả — tách khỏi bundle chính
const RichText = lazy(() => import('../../components/common/RichText'))

/** Hai nút biểu tượng cạnh "Mua ngay" — cùng kích thước với nút chữ bên trái. */
const ICON_ACTION_SX = {
  border: '1px solid',
  borderColor: 'divider',
  width: 48,
  height: 48,
  alignSelf: 'center',
} as const

/** Ảnh lớn ~440px và thumbnail 64px — xin Cloudinary bản vừa đủ thay vì ảnh gốc. */
const HERO_WIDTH = 800
const THUMB_WIDTH = 128

/** Nhãn phiên bản ghép từ các thuộc tính có giá trị; không có gì thì rơi về SKU. */
function variantLabel(variant: ProductVariant): string {
  const parts = [variant.color, variant.storage, variant.ram].filter(Boolean)
  return parts.length > 0 ? parts.join(' · ') : variant.sku
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data, isPending, isError } = useQuery({
    ...productDetailQuery(slug ?? ''),
    enabled: Boolean(slug),
  })
  const product = data?.product

  if (isPending) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton width={280} height={24} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', gap: { xs: 3, md: 5 }, flexDirection: { xs: 'column', md: 'row' } }}>
          <Skeleton variant="rounded" sx={{ flex: 1, maxWidth: { md: 440 }, aspectRatio: '1 / 1' }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton height={48} width="80%" />
            <Skeleton height={40} width="40%" sx={{ mt: 2 }} />
            <Skeleton height={80} sx={{ mt: 2 }} />
            <Skeleton variant="rounded" height={48} width={240} sx={{ mt: 3 }} />
          </Box>
        </Box>
      </Container>
    )
  }

  // BE trả 404 cho cả sản phẩm không tồn tại lẫn sản phẩm đã bị ẩn
  if (isError || !product) {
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

  // Reset bằng key thay vì useEffect: đổi sản phẩm là component dựng lại từ đầu,
  // phiên bản/ảnh/số lượng tự về mặc định mà không cần đồng bộ tay.
  return <ProductDetailContent key={product.id} product={product} />
}

function ProductDetailContent({ product }: { product: ProductDetail }) {
  const navigate = useNavigate()
  const { addToCart, isPending: addingToCart } = useAddToCart()
  const [tab, setTab] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [variantId, setVariantId] = useState<string | null>(() => getDisplayVariant(product)?.id ?? null)
  // Ảnh người dùng tự bấm chọn. `null` nghĩa là "để ảnh chạy theo phiên bản" —
  // giữ chỉ số trong mảng thì đổi phiên bản xong chỉ số cũ trỏ sang ảnh khác.
  const [pickedImageUrl, setPickedImageUrl] = useState<string | null>(null)

  // Một object dùng cho cả queryKey lẫn queryFn — viết hai lần thì key mô tả
  // sai thứ vừa fetch nếu sau này chỉ sửa một chỗ.
  const relatedQueryParams = { category: product.category.slug, limit: 5 }
  // Cùng queryKey với ProductReviews nên TanStack dùng chung một request,
  // chỉ để lấy số hiện trên nhãn tab.
  const reviewSummary = useQuery({
    queryKey: reviewKeys.productSummary(product.slug),
    queryFn: () => getProductReviewSummary(product.slug),
  })

  const relatedQuery = useQuery({
    queryKey: productKeys.list(relatedQueryParams),
    queryFn: () => getProducts(relatedQueryParams),
  })

  const activeVariants = getActiveVariants(product)
  const selectedVariant = activeVariants.find((v) => v.id === variantId) ?? activeVariants[0] ?? null
  // Dùng chung công thức giảm giá với ProductCard, đừng tự tính lại ở đây
  const price = selectedVariant ? getVariantPrice(selectedVariant) : null
  const discountPercent = price?.discountPercent ?? 0
  const stock = selectedVariant?.stock ?? 0

  // Phải dùng `||`: BE lưu CHUỖI RỖNG (không phải null) khi phiên bản không có
  // ảnh riêng — cùng cái bẫy mà getVariantImageUrl() đã ghi.
  const variantImageUrl = selectedVariant?.imageUrl || null

  // Ảnh riêng của phiên bản đứng đầu dải nếu nó chưa nằm trong bộ ảnh sản phẩm,
  // để bấm qua lại giữa nó và ảnh chung vẫn được.
  const gallery: { id: string; url: string }[] =
    variantImageUrl && !product.images.some((image) => image.url === variantImageUrl)
      ? [{ id: `variant-${selectedVariant?.id}`, url: variantImageUrl }, ...product.images]
      : product.images

  // Thứ tự ưu tiên: ảnh vừa bấm → ảnh của phiên bản đang chọn → ảnh đầu tiên
  const activeImageUrl = pickedImageUrl ?? variantImageUrl ?? gallery[0]?.url ?? null
  const related = (relatedQuery.data?.products ?? []).filter((p) => p.id !== product.id).slice(0, 4)

  const handleAddToCart = () => {
    if (selectedVariant) void addToCart(selectedVariant.id, quantity)
  }

  /**
   * Phải thêm vào giỏ TRƯỚC rồi mới sang thanh toán: CheckoutPage đặt cả giỏ,
   * nên nếu chỉ điều hướng thì giỏ rỗng sẽ bị đá ngược về /gio-hang.
   */
  const handleBuyNow = async () => {
    if (!selectedVariant) return
    const added = await addToCart(selectedVariant.id, quantity)
    if (added) navigate('/thanh-toan')
  }

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to={`/danh-muc/${product.category.slug}`} underline="hover" color="inherit">
          {product.category.name}
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', gap: { xs: 3, md: 5 }, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* ── Ảnh ── */}
        <Box sx={{ flex: 1, maxWidth: { md: 440 } }}>
          <Box
            sx={{
              position: 'relative',
              aspectRatio: '1 / 1',
              borderRadius: 4,
              bgcolor: BRAND.paper,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {activeImageUrl ? (
              <Box
                component="img"
                src={cloudinaryThumb(activeImageUrl, HERO_WIDTH)}
                alt={product.name}
                sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <ImageNotSupportedOutlinedIcon sx={{ fontSize: 96, color: 'text.disabled' }} />
            )}
            {discountPercent > 0 && (
              <Chip label={`-${discountPercent}%`} color="error" sx={{ position: 'absolute', top: 16, left: 16, fontWeight: 700 }} />
            )}
          </Box>

          {/* Ảnh sản phẩm có thể nhiều (8 ảnh là thường) — cuộn ngang kèm nút
              trượt thay vì xuống dòng đẩy cả trang dài ra */}
          {gallery.length > 1 && (
            <Box sx={{ mt: 1 }}>
              <ScrollRow gap={1.5} prevLabel="Xem ảnh trước" nextLabel="Xem ảnh tiếp theo">
                {gallery.map((image, i) => (
                  <Box
                    key={image.id}
                    component="button"
                    type="button"
                    onClick={() => setPickedImageUrl(image.url)}
                    aria-label={`Ảnh ${i + 1}`}
                    aria-pressed={image.url === activeImageUrl}
                    sx={{
                      width: 64,
                      height: 64,
                      p: 0,
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: BRAND.paper,
                      border: '2px solid',
                      borderColor: image.url === activeImageUrl ? BRAND.teal : 'transparent',
                      cursor: 'pointer',
                      transition: 'border-color .2s',
                      '&:hover': { borderColor: image.url === activeImageUrl ? BRAND.teal : 'divider' },
                    }}
                  >
                    <Box
                      component="img"
                      src={cloudinaryThumb(image.url, THUMB_WIDTH)}
                      alt=""
                      loading="lazy"
                      sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </Box>
                ))}
              </ScrollRow>
            </Box>
          )}
        </Box>

        {/* ── Thông tin ── */}
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            {product.isFeatured && (
              <Chip size="small" label="Nổi bật" sx={{ fontWeight: 700, bgcolor: BRAND.teal, color: BRAND.ink }} />
            )}
            {product.productTags.map(({ tag }) => (
              <Chip key={tag.id} size="small" label={tag.name} variant="outlined" sx={{ fontWeight: 600 }} />
            ))}
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            {product.name}
          </Typography>


          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'error.main' }}>
              {formatVND(price?.salePrice ?? 0)}
            </Typography>
            {price && discountPercent > 0 && (
              <Typography sx={{ color: 'text.secondary', textDecoration: 'line-through' }}>
                {formatVND(price.originalPrice)}
              </Typography>
            )}
          </Box>

          {/* Mỗi phiên bản có giá và tồn kho riêng — chọn xong mới biết mua được không */}
          {activeVariants.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography sx={{ fontWeight: 600, mb: 1 }}>Phiên bản</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {activeVariants.map((variant) => (
                  <Button
                    key={variant.id}
                    onClick={() => {
                      setVariantId(variant.id)
                      setQuantity(1)
                      // Chỉ nhường lại quyền chọn ảnh khi phiên bản mới CÓ ảnh
                      // riêng. Không thì đổi màu lại quăng người dùng về ảnh
                      // đầu tiên, dù chẳng có ảnh nào mới để khoe.
                      if (variant.imageUrl) setPickedImageUrl(null)
                    }}
                    disabled={variant.stock === 0}
                    variant={variant.id === selectedVariant?.id ? 'contained' : 'outlined'}
                    sx={{ borderRadius: 999, textTransform: 'none' }}
                  >
                    {variantLabel(variant)}
                    {variant.stock === 0 && ' (hết)'}
                  </Button>
                ))}
              </Box>
            </Box>
          )}



          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>Số lượng</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 999 }}>
              <IconButton size="small" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Giảm số lượng">
                <RemoveRoundedIcon fontSize="small" />
              </IconButton>
              <Typography sx={{ width: 32, textAlign: 'center', fontWeight: 700 }}>{quantity}</Typography>
              {/* Chặn ngay ở đây thay vì để BE trả lỗi lúc thêm vào giỏ */}
              <IconButton
                size="small"
                onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                disabled={quantity >= stock}
                aria-label="Tăng số lượng"
              >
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
              disabled={stock === 0 || addingToCart}
              sx={{ borderRadius: 999, px: 3, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}
            >
              Thêm vào giỏ
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={handleBuyNow}
              disabled={stock === 0}
              sx={{ borderRadius: 999, px: 4, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}
            >
              Mua ngay
            </Button>
            <FavoriteButton
              productId={product.id}
              size="large"
              sx={ICON_ACTION_SX}
            />
            <CompareButton product={product} size="large" sx={ICON_ACTION_SX} />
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
          <Tab label={`Đánh giá${reviewSummary.data ? ` (${reviewSummary.data.totalCount})` : ''}`} />
        </Tabs>

        {tab === 0 && (
          <Box sx={{ py: 3, maxWidth: 640 }}>
            {product.specs.length > 0 ? (
              product.specs.map((spec) => (
                <Box key={spec.id} sx={{ display: 'flex', py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ width: 180, color: 'text.secondary', flexShrink: 0 }}>{spec.label}</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{spec.value}</Typography>
                </Box>
              ))
            ) : (
              <Typography sx={{ color: 'text.secondary' }}>Sản phẩm chưa có thông số kỹ thuật.</Typography>
            )}
          </Box>
        )}

        {/* Mô tả do trình soạn thảo bên admin sinh ra là HTML, không phải văn
            bản thuần — in thẳng thì người dùng đọc được cả thẻ <h2><strong> */}
        {tab === 1 && (
          <Box sx={{ py: 3, maxWidth: 720 }}>
            {product.description ? (
              <Suspense fallback={<Skeleton height={240} />}>
                <RichText html={product.description} />
              </Suspense>
            ) : (
              <Typography sx={{ color: 'text.secondary' }}>Sản phẩm chưa có mô tả.</Typography>
            )}
          </Box>
        )}

        {tab === 2 && <ProductReviews slug={product.slug} />}
      </Box>

      {/* ProductSection tự ẩn khi rỗng, không cần bọc thêm điều kiện ở đây */}
      <Box sx={{ mt: 4 }}>
        <ProductSection
          title="Sản phẩm liên quan"
          products={related}
          isLoading={relatedQuery.isPending}
          viewAllTo={`/danh-muc/${product.category.slug}`}
        />
      </Box>
    </Container>
  )
}
