import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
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
  /** Chèn giữa tiêu đề và lưới — mục "Tất cả sản phẩm" dùng cho hàng lọc brand. */
  filters?: ReactNode
  /** Mục có bộ lọc riêng thì đừng biến mất khi rỗng — người dùng còn phải chọn lại. */
  hideWhenEmpty?: boolean
}

/**
 * Không tự bọc Container: chỗ gọi quyết định bề ngang (trang chủ có cột banner
 * kẹp hai bên, trang chi tiết thì nằm sẵn trong Container của trang).
 */
export default function ProductSection({
  title,
  subtitle,
  products,
  isLoading = false,
  isError = false,
  onRetry,
  viewAllTo = '/san-pham',
  filters,
  hideWhenEmpty = true,
}: ProductSectionProps) {
  // Rỗng thì ẩn hẳn, đừng để tiêu đề trơ ra. Nhưng lỗi thì PHẢI hiện: trước đây
  // API chết là cả trang chủ trắng trơn mà không nói gì.
  if (hideWhenEmpty && !isLoading && !isError && products.length === 0) return null

  return (
    <Box component="section" sx={{ py: 4 }}>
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

      {filters}

      <ProductGrid products={products} isLoading={isLoading} isError={isError} onRetry={onRetry} skeletonCount={8} />
    </Box>
  )
}
