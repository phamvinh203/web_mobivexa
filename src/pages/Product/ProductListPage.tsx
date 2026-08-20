import { useMemo, useState } from 'react'
import { useParams, useSearchParams, Link as RouterLink } from 'react-router-dom'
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
import ProductCard from '../../components/Product/ProductCard'
import ProductFilterSidebar, { PRICE_RANGES } from '../../components/Product/ProductFilterSidebar'
import { PRODUCTS } from '../../mocks/products'
import { CATEGORIES } from '../../mocks/categories'

type SortKey = 'popular' | 'bestseller' | 'price-asc' | 'price-desc' | 'newest'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Phổ biến' },
  { value: 'bestseller', label: 'Bán chạy nhất' },
  { value: 'price-asc', label: 'Giá: Thấp đến cao' },
  { value: 'price-desc', label: 'Giá: Cao đến thấp' },
  { value: 'newest', label: 'Mới nhất' },
]

const PAGE_SIZE = 12

export default function ProductListPage() {
  const { categoryId } = useParams<{ categoryId?: string }>()
  const currentCategory = CATEGORIES.find((c) => c.id === categoryId)
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('q')?.trim().toLowerCase() ?? ''

  const [selectedCategories, setSelectedCategories] = useState<string[]>(categoryId ? [categoryId] : [])
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([])
  const [sortKey, setSortKey] = useState<SortKey>('popular')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
    setVisibleCount(PAGE_SIZE)
  }
  const togglePriceRange = (id: string) => {
    setSelectedPriceRanges((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
    setVisibleCount(PAGE_SIZE)
  }
  const clearFilters = () => {
    setSelectedCategories([])
    setSelectedPriceRanges([])
    setVisibleCount(PAGE_SIZE)
  }

  const filtered = useMemo(() => {
    let list = PRODUCTS
    if (searchQuery) {
      list = list.filter((p) => p.name.toLowerCase().includes(searchQuery))
    }
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category))
    }
    if (selectedPriceRanges.length > 0) {
      const ranges = PRICE_RANGES.filter((r) => selectedPriceRanges.includes(r.id))
      list = list.filter((p) => ranges.some((r) => p.price >= r.min && (r.max === null || p.price < r.max)))
    }

    const sorted = [...list]
    switch (sortKey) {
      case 'bestseller':
        sorted.sort((a, b) => b.soldCount - a.soldCount)
        break
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'newest':
        sorted.sort((a, b) => (b.badge === 'new' ? 1 : 0) - (a.badge === 'new' ? 1 : 0))
        break
      default:
        break
    }
    return sorted
  }, [searchQuery, selectedCategories, selectedPriceRanges, sortKey])

  const visibleProducts = filtered.slice(0, visibleCount)

  const filterSidebar = (
    <ProductFilterSidebar
      selectedCategories={selectedCategories}
      onToggleCategory={toggleCategory}
      selectedPriceRanges={selectedPriceRanges}
      onTogglePriceRange={togglePriceRange}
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
        {searchQuery ? `Kết quả tìm kiếm cho "${searchParams.get('q')}"` : currentCategory ? currentCategory.name : 'Tất cả sản phẩm'}
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
        <Box sx={{ width: 240, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>{filterSidebar}</Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2, flexWrap: 'wrap' }}>
            <Typography sx={{ color: 'text.secondary' }}>{filtered.length} sản phẩm</Typography>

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
                <Select value={sortKey} onChange={(e: SelectChangeEvent) => setSortKey(e.target.value as SortKey)}>
                  {SORT_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {visibleProducts.length > 0 ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2 }}>
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </Box>
          ) : (
            <Box sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>Không tìm thấy sản phẩm phù hợp với bộ lọc.</Box>
          )}

          {visibleCount < filtered.length && (
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Button variant="outlined" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Xem thêm sản phẩm
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      <Drawer anchor="left" open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>{filterSidebar}</Box>
      </Drawer>
    </Container>
  )
}
