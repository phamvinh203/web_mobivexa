import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import ProductCard from './ProductCard'
import EmptyState from '../common/EmptyState'
import QueryErrorAlert from '../common/QueryErrorAlert'
import type MuiSvgIcon from '@mui/material/SvgIcon'
import type { ProductCardItem } from '../../services/Product/ProductTypes'

const GRID_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: 2,
} as const

interface ProductGridProps {
  products: ProductCardItem[]
  isLoading?: boolean
  /** Có isError ở đây để mọi chỗ hiện sản phẩm đều xử lý lỗi, không phải nhớ từng trang. */
  isError?: boolean
  onRetry?: () => void
  /** Số ô skeleton lúc chờ — để đúng bằng page size thì lưới không nhảy. */
  skeletonCount?: number
  emptyTitle?: string
  emptyDescription?: string
  /** Đổi biểu tượng khối trống — lưới yêu thích rỗng vì lý do khác lưới lọc rỗng. */
  emptyIcon?: typeof MuiSvgIcon
}

export default function ProductGrid({
  products,
  isLoading = false,
  isError = false,
  onRetry,
  skeletonCount = 8,
  emptyTitle = 'Không tìm thấy sản phẩm',
  emptyDescription = 'Thử bỏ bớt bộ lọc hoặc xem toàn bộ sản phẩm.',
  emptyIcon = Inventory2OutlinedIcon,
}: ProductGridProps) {
  if (isError) {
    return <QueryErrorAlert message="Không tải được danh sách sản phẩm." onRetry={onRetry} />
  }

  if (isLoading) {
    return (
      <Box sx={GRID_SX}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <Box key={i}>
            <Skeleton variant="rounded" sx={{ aspectRatio: '1 / 1', mb: 1 }} />
            <Skeleton width="40%" />
            <Skeleton width="85%" />
            <Skeleton width="55%" />
          </Box>
        ))}
      </Box>
    )
  }

  if (products.length === 0) {
    return (
      <EmptyState
        compact
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel="Xem tất cả sản phẩm"
        actionTo="/san-pham"
      />
    )
  }

  // data-stagger chỉ có tác dụng khi nằm trong <Reveal>, trang khác không đổi
  return (
    <Box sx={GRID_SX} data-stagger>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </Box>
  )
}
