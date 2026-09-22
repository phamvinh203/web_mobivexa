import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import ProductThumb from '../common/ProductThumb'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import type { ChatProductCard } from '../../services/Chat/ChatTypes'

const THUMB_SIZE = 52

interface ChatProductListProps {
  products: ChatProductCard[]
  /** Đóng khung chat sau khi bấm — trên mobile khung che kín trang vừa mở. */
  onOpenProduct: () => void
}

/**
 * Dải sản phẩm bot vừa tra được, gắn dưới bong bóng trả lời.
 *
 * Có mặt vì bot bị cấm bịa giá (SYSTEM_PROMPT của BE): nó chỉ nói được về hàng
 * thật, nên khách phải bấm thẳng sang trang chi tiết chứ không phải tự đi tìm
 * lại cái tên vừa đọc.
 *
 * Giá lấy từ payload của lượt chat, KHÔNG gọi lại GET /products: BE đã chọn sẵn
 * phiên bản rẻ nhất đang bán, và một câu trả lời có thể kèm tới 8 sản phẩm.
 */
export default function ChatProductList({ products, onOpenProduct }: ChatProductListProps) {
  if (products.length === 0) return null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
      {products.map((product) => {
        const salePrice = Number(product.salePrice)
        const originalPrice = Number(product.originalPrice)
        const hasDiscount = originalPrice > salePrice

        return (
          <Box
            key={product.id}
            component={RouterLink}
            to={`/san-pham/${product.slug}`}
            onClick={onOpenProduct}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              p: 1,
              textDecoration: 'none',
              color: 'inherit',
              bgcolor: '#fff',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              transition: 'border-color .15s, box-shadow .15s',
              '&:hover': {
                borderColor: BRAND.teal,
                boxShadow: '0 4px 14px rgba(0,191,166,.16)',
              },
            }}
          >
            <ProductThumb url={product.imageUrl} alt={product.name} size={THUMB_SIZE} />

            <Box sx={{ flex: 1, minWidth: 0 }}>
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
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.disabled', textDecoration: 'line-through' }}
                  >
                    {formatVND(originalPrice)}
                  </Typography>
                )}
              </Box>
            </Box>

            <ChevronRightRoundedIcon sx={{ color: 'text.disabled', flexShrink: 0 }} />
          </Box>
        )
      })}
    </Box>
  )
}
