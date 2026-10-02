import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import SectionHeading from './SectionHeading'
import { useCategories } from '../../hooks/useCategories'
import { cloudinaryThumb } from '../../services/Product/productHelpers'
import { BRAND } from '../../config/brand'
import { categoryPath } from '../../config/routes'

/** Vừa một hàng desktop; muốn xem hết thì đã có menu danh mục ở Header. */
const MAX_CATEGORIES = 6
/** Ô ảnh ~120px, xin bản 2x. */
const THUMB_WIDTH = 240

/**
 * Lối vào theo danh mục cấp 1. Cùng queryKey với Header nên không phát sinh
 * request. Khối điều hướng phụ: đang tải, lỗi hay rỗng đều ẩn hẳn chứ không
 * chiếm chỗ bằng skeleton.
 */
export default function CategorySection() {
  const { categories } = useCategories()
  // Cấp con đã có trong trang của danh mục cha
  const topLevel = categories.filter((category) => category.parentId === null).slice(0, MAX_CATEGORIES)

  if (topLevel.length === 0) return null

  return (
    <Box component="section" sx={{ py: 4 }}>
      <SectionHeading eyebrow="Danh mục" title="Mua theo danh mục" viewAllTo="/san-pham" />

      <Box
        data-stagger
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(6, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {topLevel.map((category) => (
          <Box
            key={category.id}
            component={RouterLink}
            to={categoryPath(category.slug)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              p: { xs: 1.5, md: 2 },
              bgcolor: '#fff',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              color: 'text.primary',
              textDecoration: 'none',
              transition: 'border-color .2s, box-shadow .2s',
              '&:hover, &:focus-visible': { borderColor: 'primary.main', boxShadow: 4 },
              '&:hover img, &:focus-visible img': { transform: 'scale(1.06)' },
            }}
          >
            <Box
              sx={{
                width: '100%',
                aspectRatio: '1 / 1',
                display: 'grid',
                placeItems: 'center',
                bgcolor: BRAND.paper,
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              {category.imageUrl ? (
                // Tên đã nằm ngay dưới ảnh nên ảnh chỉ để trang trí
                <Box
                  component="img"
                  src={cloudinaryThumb(category.imageUrl, THUMB_WIDTH)}
                  alt=""
                  loading="lazy"
                  sx={{ width: '80%', height: '80%', objectFit: 'contain', transition: 'transform .3s' }}
                />
              ) : (
                <CategoryRoundedIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
              )}
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'center' }}>
              {category.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
