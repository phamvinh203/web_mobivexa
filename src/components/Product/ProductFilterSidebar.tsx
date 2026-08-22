import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Skeleton from '@mui/material/Skeleton'
import type { Category } from '../../services/Category/CategoryTypes'
import type { Brand } from '../../services/Brand/BrandTypes'
import type { TagWithCount } from '../../services/Tag/TagTypes'
import { PRICE_RANGES } from '../../config/priceRanges'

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
      <FormControlLabel value="" control={<Radio size="small" />} label="Tất cả" />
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

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 800 }}>Bộ lọc</Typography>
        <Button size="small" onClick={onClear} disabled={!hasFilter}>
          Xóa lọc
        </Button>
      </Box>

      <Divider sx={{ my: 1.5 }} />

      {/* BE lọc theo MỘT slug cho mỗi chiều nên đây là radio, không phải checkbox */}
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Danh mục
      </Typography>
      <FilterRadioGroup
        items={categories.map((c) => ({ id: c.id, value: c.slug, label: c.name }))}
        value={selectedCategory}
        onChange={onCategoryChange}
        isLoading={categoriesLoading}
      />

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Thương hiệu
      </Typography>
      <FilterRadioGroup
        items={brands.map((b) => ({ id: b.id, value: b.slug, label: b.name }))}
        value={selectedBrand}
        onChange={onBrandChange}
        isLoading={brandsLoading}
      />

      {/* Tag ít và ngắn nên để dạng chip cho gọn; số trong ngoặc là _count.productTags */}
      {(tagsLoading || tags.length > 0) && (
        <>
          <Divider sx={{ my: 1.5 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
            Khuyến mãi
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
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
        </>
      )}

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Khoảng giá
      </Typography>
      <FilterRadioGroup
        items={PRICE_RANGES.map((r) => ({ id: r.id, value: r.id, label: r.label }))}
        value={selectedPriceRange}
        onChange={onPriceRangeChange}
      />
    </Box>
  )
}
