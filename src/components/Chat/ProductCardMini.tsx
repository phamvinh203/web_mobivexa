import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded'
import { useAddToCart } from '../../hooks/useCart'
import { productDetailQuery } from '../../services/Product/ProductService'
import { getCheapestVariant } from '../../services/Product/productHelpers'
import type { ChatStreamProduct } from '../../services/chat.api'
import ProductThumb from '../common/ProductThumb'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import { productPath } from '../../config/routes'

interface ProductCardMiniProps {
  product: ChatStreamProduct
  /** Đóng khung chat sau khi bấm — trên mobile khung che kín trang vừa mở. */
  onOpenProduct: () => void
}

/**
 * Card sản phẩm nhúng ngay trong bubble bot.
 *
 * "Thêm vào giỏ" cần variantId mà event `products` của hợp đồng SSE KHÔNG mang
 * (chỉ có id sản phẩm), nên quy trình là: lấy chi tiết theo slug (qua cache TanStack
 * nên dùng lại luôn nếu trang chi tiết/so sánh đã tải) rồi
 * chọn phiên bản RẺ NHẤT còn hàng để addCartItem — đúng tinh thần bot luôn tư
 * vấn giá tốt nhất. Không tra được variant (404, hết hàng...) thì đẩy khách sang
 * trang chi tiết để tự chọn, không để nút thành nút chết.
 *
 * Guest bấm: useAddToCart đã lo — toast mời đăng nhập + điều hướng /login kèm
 * đường quay lại, đúng pattern của mọi nút mua hàng khác trên web.
 */
export default function ProductCardMini({ product, onOpenProduct }: ProductCardMiniProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { addToCart } = useAddToCart()
  const [isAdding, setIsAdding] = useState(false)

  const salePrice = Number(product.salePrice)
  const originalPrice = Number(product.originalPrice)
  const hasDiscount = originalPrice > salePrice

  const handleAddToCart = async () => {
    if (isAdding) return
    setIsAdding(true)

    try {
      const { product: detail } = await queryClient.fetchQuery(productDetailQuery(product.slug))
      const cheapest = getCheapestVariant(detail.variants.filter((variant) => variant.isActive && variant.stock > 0))

      if (!cheapest) {
        // Không còn bản nào bán trực tiếp được — trang chi tiết vẫn có mô tả để khách quyết.
        onOpenProduct()
        navigate(productPath(product.slug))
        return
      }

      // false = guest đã được đưa sang /login hoặc đã có toast lỗi — cả hai trường
      // hợp đã được xử lý thông báo, không điều hướng thêm.
      await addToCart(cheapest.id, 1)
    } catch {
      // Lỗi mạng / 404 khi tra chi tiết: đưa sang trang chi tiết là hướng thoát an toàn.
      onOpenProduct()
      navigate(productPath(product.slug))
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Box
      sx={{
        p: 1,
        bgcolor: '#fff',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        transition: 'border-color .15s, box-shadow .15s',
        '&:hover': { borderColor: BRAND.teal },
      }}
    >
      <Box
        component={RouterLink}
        to={productPath(product.slug)}
        onClick={onOpenProduct}
        sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, textDecoration: 'none', color: 'inherit' }}
      >
        <ProductThumb url={product.imageUrl} alt={product.name} size={56} />

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {product.brand && (
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', lineHeight: 1.3 }}>
              {product.brand}
            </Typography>
          )}

          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.name}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mt: 0.25 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND.teal }}>
              {formatVND(salePrice)}
            </Typography>
            {hasDiscount && (
              <Typography variant="caption" sx={{ color: 'text.disabled', textDecoration: 'line-through' }}>
                {formatVND(originalPrice)}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button
          size="small"
          variant="outlined"
          component={RouterLink}
          to={productPath(product.slug)}
          onClick={onOpenProduct}
          fullWidth
          sx={{ py: 0.5, px: 1, minHeight: 0, borderColor: 'divider', color: 'text.secondary' }}
        >
          Xem chi tiết
        </Button>

        <Button
          size="small"
          variant="contained"
          color="primary"
          onClick={handleAddToCart}
          disabled={isAdding}
          startIcon={isAdding ? <CircularProgress size={14} color="inherit" /> : <AddShoppingCartRoundedIcon />}
          fullWidth
          sx={{ py: 0.5, px: 1, minHeight: 0 }}
        >
          {isAdding ? 'Đang thêm…' : 'Thêm vào giỏ'}
        </Button>
      </Box>
    </Box>
  )
}
