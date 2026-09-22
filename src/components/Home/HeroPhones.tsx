import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import type { ProductCardItem } from '../../services/Product/ProductTypes'
import {
  cloudinaryThumb,
  getCoverImageUrl,
  getDisplayPrice,
} from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

/** Ô ảnh trong hero rộng ~200px, xin Cloudinary bản 2x cho màn retina. */
const THUMB_WIDTH = 400

/** Số máy khoe trong hero. HomePage cắt danh sách theo đúng con số này. */
export const HERO_COUNT = 3

interface HeroPhonesProps {
  /** Đúng 3 máy nổi bật mới nhất — HomePage cắt sẵn từ danh sách featured. */
  products: ProductCardItem[]
  isPending: boolean
}

/**
 * Card rút gọn dùng riêng cho hero: không có nút yêu thích / so sánh / thêm giỏ
 * như ProductCard, vì hero là chỗ dẫn dụ bấm vào xem chứ không phải chỗ thao tác.
 */
function PhoneCard({ product, raised = false }: { product: ProductCardItem; raised?: boolean }) {
  const price = getDisplayPrice(product)
  const coverUrl = getCoverImageUrl(product)

  return (
    <Box
      component={RouterLink}
      to={`/san-pham/${product.slug}`}
      sx={{
        flex: { xs: '0 0 58%', sm: 1 },
        minWidth: 0,
        scrollSnapAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#fff',
        color: 'text.primary',
        textDecoration: 'none',
        borderRadius: 3,
        p: 1.5,
        boxShadow: raised ? 12 : 4,
        // Ô giữa nhô lên để khối 3 máy có điểm nhìn, chỉ từ md trở lên vì
        // dưới md ba card nằm trong dải cuộn ngang
        transform: { xs: 'none', md: raised ? 'translateY(-16px)' : 'none' },
        transition: 'transform .2s, box-shadow .2s',
        '&:hover': {
          boxShadow: 12,
          transform: { xs: 'none', md: raised ? 'translateY(-22px)' : 'translateY(-6px)' },
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          aspectRatio: '1 / 1',
          bgcolor: BRAND.paper,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        {coverUrl ? (
          <Box
            component="img"
            src={cloudinaryThumb(coverUrl, THUMB_WIDTH)}
            alt={product.name}
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        ) : (
          <ImageNotSupportedOutlinedIcon
            sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 40, color: 'text.disabled' }}
          />
        )}
      </Box>

      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mt: 1 }}>
        {product.brand.name}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 700,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          minHeight: 40,
        }}
      >
        {product.name}
      </Typography>
      {price && (
        <Typography sx={{ fontWeight: 800, color: 'error.main', mt: 0.5 }}>
          {formatVND(price.salePrice)}
        </Typography>
      )}
    </Box>
  )
}

/**
 * Hero trang chủ: lời giới thiệu về điện thoại kèm 3 máy nổi bật mới nhất.
 *
 * Ba máy lấy từ danh sách featured (endpoint đã sắp mới nhất trước). BE không
 * trả `category` ở /products/featured nên không lọc được riêng điện thoại —
 * cửa hàng bán điện thoại là chính nên lấy nguyên top 3 featured.
 */
export default function HeroPhones({ products, isPending }: HeroPhonesProps) {
  const showCards = isPending || products.length > 0

  return (
    <Box
      sx={{
        borderRadius: 4,
        p: { xs: 3, md: 5 },
        color: '#fff',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: showCards ? '5fr 7fr' : '1fr' },
        gap: { xs: 3.5, md: 5 },
        alignItems: 'center',
        background: `radial-gradient(110% 120% at 90% 0%, ${BRAND.tealHover}55 0%, transparent 55%), linear-gradient(120deg, ${BRAND.ink} 0%, #191f24 100%)`,
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: BRAND.teal }} />
          <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 800, letterSpacing: 1.5 }}>
            Điện thoại chính hãng
          </Typography>
        </Box>

        <Typography
          variant="h3"
          component="h1"
          sx={{ fontWeight: 800, mt: 1, fontSize: { xs: 30, sm: 38, md: 44 }, lineHeight: 1.15 }}
        >
          Chọn điện thoại đúng chiếc bạn cần
        </Typography>

        <Typography sx={{ mt: 2, color: 'grey.400', maxWidth: 460, lineHeight: 1.7 }}>
          Máy nguyên seal, bảo hành đầy đủ và đổi trả trong 7 ngày nếu lỗi nhà sản xuất. Giá từng
          phiên bản dung lượng, màu sắc hiện rõ trước khi đặt.
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3.5 }}>
          <Button
            component={RouterLink}
            to="/san-pham"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ borderRadius: 999, px: 3 }}
          >
            Xem tất cả điện thoại
          </Button>
          <Button
            component={RouterLink}
            to="/san-pham?sort=newest"
            variant="outlined"
            sx={{
              borderRadius: 999,
              px: 3,
              color: '#fff',
              borderColor: 'rgba(255,255,255,.35)',
              '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' },
            }}
          >
            Hàng mới về
          </Button>
        </Box>
      </Box>

      {showCards && (
        <Box>
          <Typography
            variant="caption"
            sx={{ color: 'grey.400', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}
          >
            Nổi bật gần đây
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: { xs: 1.5, md: 2 },
              mt: 1.5,
              // Dưới sm ba card không đủ chỗ nằm cạnh nhau mà vẫn đọc được giá,
              // nên cho cuộn ngang có điểm dừng thay vì bóp nhỏ chữ
              overflowX: { xs: 'auto', sm: 'visible' },
              scrollSnapType: { xs: 'x mandatory', sm: 'none' },
              pb: { xs: 1, sm: 0 },
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {isPending
              ? Array.from({ length: HERO_COUNT }, (_, i) => (
                  <Skeleton
                    key={i}
                    variant="rounded"
                    sx={{ flex: { xs: '0 0 58%', sm: 1 }, aspectRatio: '3 / 4', borderRadius: 3 }}
                  />
                ))
              : products.map((product, index) => (
                  <PhoneCard key={product.id} product={product} raised={index === 1} />
                ))}
          </Box>
        </Box>
      )}
    </Box>
  )
}
