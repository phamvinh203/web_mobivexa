import { useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link as RouterLink } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Select from '@mui/material/Select'
import type { SelectChangeEvent } from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded'
import ProductGrid from '../../components/Product/ProductGrid'
import ProductFilterSidebar from '../../components/Product/ProductFilterSidebar'
import PaginationBar from '../../components/common/PaginationBar'
import { getProducts, productKeys } from '../../services/Product/ProductService'
import type { ProductListQuery, ProductSort } from '../../services/Product/ProductTypes'
import { brandKeys, getBrands } from '../../services/Brand/BrandService'
import { getTags, tagKeys } from '../../services/Tag/TagService'
import { useCategories } from '../../hooks/useCategories'
import { PRICE_RANGES } from '../../config/priceRanges'

/**
 * BE chỉ hỗ trợ 4 kiểu sắp xếp (resolveSort trong product.service.ts).
 * "Phổ biến" và "Bán chạy" của bản mock không làm được vì schema chưa có
 * soldCount; sắp theo giá cũng không, vì giá nằm ở bảng variant.
 */
const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'oldest', label: 'Cũ nhất' },
  { value: 'name_asc', label: 'Tên A → Z' },
  { value: 'name_desc', label: 'Tên Z → A' },
]

const PAGE_SIZE = 12

export default function ProductListPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Bộ lọc nằm trên URL: quay lại / chia sẻ link đều giữ đúng kết quả
  const search = searchParams.get('q')?.trim() ?? ''
  const priceRangeId = searchParams.get('price') ?? ''
  const brand = searchParams.get('brand') ?? ''
  const tag = searchParams.get('tag') ?? ''
  const sort = (searchParams.get('sort') as ProductSort | null) ?? 'newest'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  // Vào qua /danh-muc/:categorySlug thì danh mục do route quyết định
  const category = categorySlug ?? searchParams.get('category') ?? ''

  const { categories, isPending: categoriesPending } = useCategories()
  const brandsQuery = useQuery({ queryKey: brandKeys.list, queryFn: getBrands })
  const tagsQuery = useQuery({ queryKey: tagKeys.list, queryFn: getTags })
  const currentCategory = categories.find((c) => c.slug === category)

  const priceRange = PRICE_RANGES.find((r) => r.id === priceRangeId)
  const query: ProductListQuery = {
    page,
    limit: PAGE_SIZE,
    sort,
    ...(search && { search }),
    ...(category && { category }),
    ...(brand && { brand }),
    ...(tag && { tag }),
    ...(priceRange && {
      minPrice: priceRange.min,
      ...(priceRange.max !== null && { maxPrice: priceRange.max }),
    }),
  }

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
    // Đổi trang/bộ lọc thì giữ lưới cũ thay vì đập về 12 skeleton
    placeholderData: keepPreviousData,
  })

  const products = data?.products ?? []
  const pagination = data?.pagination

  /**
   * Đổi bộ lọc thì về trang 1, không thì dễ rơi vào trang trống, và đóng luôn
   * drawer trên mobile. Đóng drawer để ở đây chứ không rải trong từng handler —
   * trước đó chọn thương hiệu thì drawer đóng còn chọn khoảng giá thì không.
   * Nút sắp xếp và phân trang nằm ngoài drawer nên với chúng đây là no-op.
   */
  const patchParams = (patch: Record<string, string>, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    if (resetPage) next.delete('page')
    setSearchParams(next)
    setMobileFilterOpen(false)
  }

  const handleCategoryChange = (slug: string) => {
    setMobileFilterOpen(false)
    // Đang ở /danh-muc/:slug mà đổi danh mục thì phải đổi luôn URL, không thì
    // route ghi đè lựa chọn mới. Mang theo query hiện tại (trừ page) — không thì
    // đổi danh mục sẽ âm thầm xoá cả brand/tag/price/sort đang chọn.
    if (categorySlug !== undefined) {
      const kept = new URLSearchParams(searchParams)
      kept.delete('page')
      const suffix = kept.toString() ? '?' + kept.toString() : ''
      navigate((slug ? `/danh-muc/${slug}` : '/san-pham') + suffix)
      return
    }
    patchParams({ category: slug })
  }

  const clearFilters = () => {
    setMobileFilterOpen(false)
    if (categorySlug !== undefined) {
      navigate('/san-pham')
      return
    }
    patchParams({ category: '', brand: '', tag: '', price: '' })
  }

  const filterSidebar = (
    <ProductFilterSidebar
      categories={categories}
      brands={brandsQuery.data?.brands ?? []}
      tags={tagsQuery.data?.tags ?? []}
      categoriesLoading={categoriesPending}
      brandsLoading={brandsQuery.isPending}
      tagsLoading={tagsQuery.isPending}
      selectedCategory={category}
      onCategoryChange={handleCategoryChange}
      selectedBrand={brand}
      onBrandChange={(slug) => patchParams({ brand: slug })}
      selectedTag={tag}
      onTagChange={(slug) => patchParams({ tag: slug })}
      selectedPriceRange={priceRangeId}
      onPriceRangeChange={(id) => patchParams({ price: id })}
      onClear={clearFilters}
    />
  )

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to="/san-pham" underline="hover" color="inherit">
          Sản phẩm
        </Link>
        {currentCategory && <Typography color="text.primary">{currentCategory.name}</Typography>}
      </Breadcrumbs>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        {search
          ? `Kết quả tìm kiếm cho "${search}"`
          : currentCategory
            ? currentCategory.name
            : 'Tất cả sản phẩm'}
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
        <Box sx={{ width: 240, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>{filterSidebar}</Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2, flexWrap: 'wrap' }}>
            <Typography sx={{ color: 'text.secondary' }}>
              {isPending ? 'Đang tải...' : `${pagination?.total ?? 0} sản phẩm`}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<FilterListRoundedIcon />}
                sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                onClick={() => setMobileFilterOpen(true)}
              >
                Lọc
              </Button>

              <FormControl size="small" sx={{ minWidth: 180 }}>
                <Select
                  value={sort}
                  onChange={(e: SelectChangeEvent) => patchParams({ sort: e.target.value })}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <ProductGrid
            products={products}
            isLoading={isPending}
            isError={isError}
            onRetry={() => refetch()}
            skeletonCount={PAGE_SIZE}
            emptyTitle="Không tìm thấy sản phẩm phù hợp"
            emptyDescription="Thử bỏ bớt bộ lọc hoặc xem toàn bộ sản phẩm."
          />

          {pagination && (
            <PaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={(value) => patchParams({ page: String(value) }, { resetPage: false })}
            />
          )}
        </Box>
      </Box>

      <Drawer anchor="left" open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>{filterSidebar}</Box>
      </Drawer>
    </Container>
  )
}
