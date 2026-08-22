import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import ProductGrid from '../Product/ProductGrid'
import type { ProductCardItem } from '../../services/Product/ProductTypes'

interface ProductSectionProps {
  title: string
  subtitle?: string
  products: ProductCardItem[]
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  viewAllTo?: string
}

export default function ProductSection({
  title,
  subtitle,
  products,
  isLoading = false,
  isError = false,
  onRetry,
  viewAllTo = '/san-pham',
}: ProductSectionProps) {
  // Rỗng thì ẩn hẳn, đừng để tiêu đề trơ ra. Nhưng lỗi thì PHẢI hiện: trước đây
  // API chết là cả trang chủ trắng trơn mà không nói gì.
  if (!isLoading && !isError && products.length === 0) return null

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', mb: 2.5, gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Link component={RouterLink} to={viewAllTo} underline="hover" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
          Xem tất cả
        </Link>
      </Box>

      <ProductGrid products={products} isLoading={isLoading} isError={isError} onRetry={onRetry} skeletonCount={8} />
    </Container>
  )
}
