import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import SectionHeading from './SectionHeading'
import ProductGrid from '../Product/ProductGrid'
import type { ProductCardItem } from '../../services/Product/ProductTypes'

interface ProductSectionProps {
  title: string
  /** Chữ nhỏ màu xanh trên tiêu đề — trang chủ dùng, trang chi tiết thì không. */
  eyebrow?: string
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
  eyebrow,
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
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} viewAllTo={viewAllTo} />

      {filters}

      <ProductGrid products={products} isLoading={isLoading} isError={isError} onRetry={onRetry} skeletonCount={8} />
    </Box>
  )
}
