import type { SxProps, Theme } from '@mui/material/styles'
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded'
import ToggleIconButton from '../common/ToggleIconButton'
import { useCompare } from '../../context/CompareContext'
import { getCoverImageUrl } from '../../services/Product/productHelpers'
import type { ProductImage, ProductVariant } from '../../services/Product/ProductTypes'

/**
 * Nêu THỨ CẦN thay vì liệt kê nguồn cung, cùng lối với AnyProduct ở
 * productHelpers: cả ProductCardItem lẫn ProductDetail đều thoả, nên card và
 * trang chi tiết truyền thẳng sản phẩm của mình vào.
 */
interface ComparableProduct {
  id: string
  slug: string
  name: string
  images: ProductImage[]
  variants: ProductVariant[]
}

interface CompareButtonProps {
  product: ComparableProduct
  size?: 'small' | 'medium' | 'large'
  sx?: SxProps<Theme>
}

/**
 * Nút thêm/bỏ so sánh. Tự dựng ảnh chụp sản phẩm cho khay so sánh — trước đó hai
 * chỗ gọi mỗi chỗ tự ghép object đó một kiểu, tức là hình dạng của thứ nằm trong
 * localStorage bị chép ra hai file.
 */
export default function CompareButton({ product, size, sx }: CompareButtonProps) {
  const { isComparing, toggleCompare } = useCompare()
  const active = isComparing(product.slug)

  return (
    <ToggleIconButton
      active={active}
      label="Thêm vào so sánh"
      activeLabel="Bỏ khỏi so sánh"
      icon={CompareArrowsRoundedIcon}
      activeColor="primary.main"
      onToggle={() =>
        toggleCompare({
          slug: product.slug,
          name: product.name,
          imageUrl: getCoverImageUrl(product),
        })
      }
      size={size}
      sx={sx}
    />
  )
}
