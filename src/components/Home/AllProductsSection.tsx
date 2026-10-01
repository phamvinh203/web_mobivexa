import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import ProductSection from './ProductSection'
import BrandFilterRow from './BrandFilterRow'
import { getProducts, productKeys } from '../../services/Product/ProductService'
import type { ProductListQuery } from '../../services/Product/ProductTypes'

const PAGE_LIMIT = 12

/**
 * Mục "Tất cả sản phẩm" kèm hàng logo thương hiệu để lọc TẠI CHỖ.
 *
 * Khác hàng brand ở đầu trang (bấm là sang trang danh sách): ở đây bấm chỉ đổi
 * lưới ngay bên dưới, người dùng không rời trang chủ. Vì thế brand đang chọn là
 * state cục bộ chứ không đẩy lên URL — URL của trang chủ không nên mang bộ lọc
 * của một mục, còn ai muốn link chia sẻ được thì bấm "Xem tất cả".
 */
export default function AllProductsSection() {
  const [brandSlug, setBrandSlug] = useState('')

  // resolveSort() bên BE mặc định là createdAt desc, trùng với "Hàng mới về" ở
  // trên — cho mục này thứ tự A→Z để hai lưới không hiện y hệt nhau.
  const query: ProductListQuery = {
    limit: PAGE_LIMIT,
    sort: 'name_asc',
    ...(brandSlug && { brand: brandSlug }),
  }

  const { data, isPending, isError, refetch, isPlaceholderData } = useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
    // Đổi brand thì giữ lưới cũ mờ đi thay vì đập về 12 skeleton
    placeholderData: keepPreviousData,
  })

  return (
    <Box sx={{ opacity: isPlaceholderData ? 0.6 : 1, transition: 'opacity .2s' }}>
      <ProductSection
        eyebrow="Tất cả"
        title="Tất cả sản phẩm"
        subtitle="Lọc nhanh theo thương hiệu"
        products={data?.products ?? []}
        isLoading={isPending}
        isError={isError}
        onRetry={() => refetch()}
        viewAllTo={brandSlug ? `/san-pham?brand=${brandSlug}` : '/san-pham'}
        hideWhenEmpty={false}
        filters={<BrandFilterRow value={brandSlug} onChange={setBrandSlug} />}
      />
    </Box>
  )
}
