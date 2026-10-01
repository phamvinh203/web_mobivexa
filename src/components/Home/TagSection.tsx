import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import ProductSection from './ProductSection'
import { getTags, tagKeys } from '../../services/Tag/TagService'
import { getProducts, productKeys } from '../../services/Product/ProductService'
import type { ProductListQuery } from '../../services/Product/ProductTypes'

const MAX_TABS = 4
const PAGE_LIMIT = 8

/**
 * Tab theo tag có nhiều máy nhất, lọc TẠI CHỖ như mục "Tất cả sản phẩm":
 * tag đang chọn là state cục bộ, ai muốn link chia sẻ thì bấm "Xem tất cả".
 */
export default function TagSection() {
  const tagsQuery = useQuery({ queryKey: tagKeys.list, queryFn: getTags })
  // Tag chưa gắn máy nào thì bỏ — bấm vào chỉ ra một lưới rỗng
  const tags = (tagsQuery.data?.tags ?? [])
    .filter((tag) => tag._count.productTags > 0)
    .sort((a, b) => b._count.productTags - a._count.productTags)
    .slice(0, MAX_TABS)

  const [selected, setSelected] = useState('')
  // Chưa bấm tab nào thì lấy tag đầu — suy ra lúc render, khỏi setState trong effect khi tags về
  const activeSlug = selected || tags[0]?.slug || ''

  const query: ProductListQuery = { limit: PAGE_LIMIT, tag: activeSlug }
  const products = useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
    enabled: activeSlug !== '',
    // Đổi tab thì giữ lưới cũ mờ đi thay vì đập về 8 skeleton
    placeholderData: keepPreviousData,
  })

  // Khối điều hướng phụ: lỗi hay chưa có tag nào thì ẩn hẳn
  if (tags.length === 0) return null

  return (
    <Box sx={{ opacity: products.isPlaceholderData ? 0.6 : 1, transition: 'opacity .2s' }}>
      <ProductSection
        eyebrow="Theo nhu cầu"
        title="Chọn theo nhu cầu"
        products={products.data?.products ?? []}
        isLoading={products.isPending}
        isError={products.isError}
        onRetry={() => products.refetch()}
        viewAllTo={`/san-pham?tag=${activeSlug}`}
        hideWhenEmpty={false}
        filters={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
            {tags.map((tag) => {
              const active = tag.slug === activeSlug
              return (
                <Chip
                  key={tag.id}
                  label={tag.name}
                  clickable
                  onClick={() => setSelected(tag.slug)}
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  aria-pressed={active}
                  sx={{ fontWeight: 700 }}
                />
              )
            })}
          </Box>
        }
      />
    </Box>
  )
}
