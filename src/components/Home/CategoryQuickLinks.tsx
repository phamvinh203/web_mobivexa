import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Skeleton from '@mui/material/Skeleton'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import { useCategories } from '../../hooks/useCategories'
import { cloudinaryThumb } from '../../services/Product/productHelpers'
import { BRAND } from '../../config/brand'

const CIRCLE_SIZE = 64

export default function CategoryQuickLinks() {
  const { categories, isPending } = useCategories()

  // Danh mục do admin tạo nên không map cứng icon theo slug được nữa — dùng ảnh
  // thật của danh mục, thiếu ảnh mới rơi về icon chung.
  if (!isPending && categories.length === 0) return null

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: { xs: 'flex-start', sm: 'center' }, gap: { xs: 3, sm: 5 } }}>
        {isPending
          ? Array.from({ length: 5 }, (_, i) => (
              <Box key={i} sx={{ width: 88, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Skeleton variant="circular" width={CIRCLE_SIZE} height={CIRCLE_SIZE} />
                <Skeleton width="80%" />
              </Box>
            ))
          : categories.map((category) => (
              <Box
                key={category.id}
                component={RouterLink}
                to={`/danh-muc/${category.slug}`}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  width: 88,
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <Box
                  sx={{
                    width: CIRCLE_SIZE,
                    height: CIRCLE_SIZE,
                    borderRadius: '50%',
                    bgcolor: BRAND.paper,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    transition: 'background-color .2s',
                    '&:hover': { bgcolor: '#E4F8F4' },
                  }}
                >
                  {category.imageUrl ? (
                    <Box
                      component="img"
                      src={cloudinaryThumb(category.imageUrl, CIRCLE_SIZE * 2)}
                      alt={category.name}
                      loading="lazy"
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <CategoryRoundedIcon sx={{ color: BRAND.teal, fontSize: 28 }} />
                  )}
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center' }}>
                  {category.name}
                </Typography>
              </Box>
            ))}
      </Box>
    </Container>
  )
}
