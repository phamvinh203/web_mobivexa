import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Skeleton from '@mui/material/Skeleton'
import FilterGroup from './FilterGroup'
import type { Category } from '../../services/Category/CategoryTypes'
import type { Brand } from '../../services/Brand/BrandTypes'
import type { TagWithCount } from '../../services/Tag/TagTypes'
import { PRICE_RANGES } from '../../config/priceRanges'

const ALL_LABEL = 'Tất cả'

/**
 * Nhãn hiện cạnh tiêu đề khi nhóm đang đóng. Danh sách chưa tải xong thì trả
 * undefined chứ đừng nói "Tất cả": vào qua /danh-muc/:slug là đã có bộ lọc rồi,
 * nói "Tất cả" lúc đó là sai.
 */
function summaryOf(
  items: { value: string; label: string }[],
  selected: string,
): string | undefined {
  if (items.length === 0) return undefined
  return items.find((item) => item.value === selected)?.label ?? ALL_LABEL
}

/** Nhóm radio "Tất cả + danh sách" — dùng cho danh mục, thương hiệu và khoảng giá. */
function FilterRadioGroup({
  items,
  value,
  onChange,
  isLoading,
}: {
  items: { id: string; value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  isLoading?: boolean
}) {
  if (isLoading) {
    return (
      <Box sx={{ pl: 1 }}>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} width="70%" height={32} />
        ))}
      </Box>
    )
  }

  return (
    <RadioGroup value={value} onChange={(e) => onChange(e.target.value)}>
      <FormControlLabel value="" control={<Radio size="small" />} label={ALL_LABEL} />
      {items.map((item) => (
        <FormControlLabel
          key={item.id}
          value={item.value}
          control={<Radio size="small" />}
          label={item.label}
        />
      ))}
    </RadioGroup>
  )
}

interface ProductFilterSidebarProps {
  categories: Category[]
  brands: Brand[]
  tags: TagWithCount[]
  /** Tách theo nhóm: danh mục không phải chờ brand/tag mới hiện được. */
  categoriesLoading?: boolean
  brandsLoading?: boolean
  tagsLoading?: boolean
  /** slug, chuỗi rỗng = tất cả */
  selectedCategory: string
  onCategoryChange: (slug: string) => void
  selectedBrand: string
  onBrandChange: (slug: string) => void
  selectedTag: string
  onTagChange: (slug: string) => void
  /** id khoảng giá, chuỗi rỗng = tất cả */
  selectedPriceRange: string
  onPriceRangeChange: (id: string) => void
  onClear: () => void
}

export default function ProductFilterSidebar({
  categories,
  brands,
  tags,
  categoriesLoading = false,
  brandsLoading = false,
  tagsLoading = false,
  selectedCategory,
  onCategoryChange,
  selectedBrand,
  onBrandChange,
  selectedTag,
  onTagChange,
  selectedPriceRange,
  onPriceRangeChange,
  onClear,
}: ProductFilterSidebarProps) {
  const hasFilter = Boolean(selectedCategory || selectedBrand || selectedTag || selectedPriceRange)

  const categoryItems = categories.map((c) => ({ id: c.id, value: c.slug, label: c.name }))
  const brandItems = brands.map((b) => ({ id: b.id, value: b.slug, label: b.name }))
  const priceItems = PRICE_RANGES.map((r) => ({ id: r.id, value: r.id, label: r.label }))

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 800 }}>Bộ lọc</Typography>
        <Button size="small" onClick={onClear} disabled={!hasFilter}>
          Xóa lọc
        </Button>
      </Box>

      <Divider sx={{ my: 1 }} />

      {/* BE lọc theo MỘT slug cho mỗi chiều nên đây là radio, không phải checkbox */}
      <FilterGroup title="Danh mục" summary={summaryOf(categoryItems, selectedCategory)}>
        <FilterRadioGroup
          items={categoryItems}
          value={selectedCategory}
          onChange={onCategoryChange}
          isLoading={categoriesLoading}
        />
      </FilterGroup>

      <Divider sx={{ my: 1 }} />

      <FilterGroup title="Thương hiệu" summary={summaryOf(brandItems, selectedBrand)}>
        <FilterRadioGroup
          items={brandItems}
          value={selectedBrand}
          onChange={onBrandChange}
          isLoading={brandsLoading}
        />
      </FilterGroup>

      {/* Tag ít và ngắn nên để dạng chip cho gọn; số trong ngoặc là _count.productTags */}
      {(tagsLoading || tags.length > 0) && (
        <>
          <Divider sx={{ my: 1 }} />
          <FilterGroup
            title="Khuyến mãi"
            summary={summaryOf(tags.map((t) => ({ value: t.slug, label: t.name })), selectedTag)}
          >
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', pt: 0.5 }}>
              {tags.map((tag) => {
                const active = tag.slug === selectedTag
                return (
                  <Chip
                    key={tag.id}
                    label={`${tag.name} (${tag._count.productTags})`}
                    size="small"
                    variant={active ? 'filled' : 'outlined'}
                    color={active ? 'primary' : 'default'}
                    onClick={() => onTagChange(active ? '' : tag.slug)}
                  />
                )
              })}
            </Box>
          </FilterGroup>
        </>
      )}

      <Divider sx={{ my: 1 }} />

      <FilterGroup title="Khoảng giá" summary={summaryOf(priceItems, selectedPriceRange)}>
        <FilterRadioGroup items={priceItems} value={selectedPriceRange} onChange={onPriceRangeChange} />
      </FilterGroup>
    </Box>
  )
}
