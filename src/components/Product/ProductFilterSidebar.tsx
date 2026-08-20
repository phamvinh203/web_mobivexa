import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Skeleton from '@mui/material/Skeleton'
import type { Category } from '../../services/Category/CategoryTypes'
import { PRICE_RANGES } from '../../config/priceRanges'

interface ProductFilterSidebarProps {
  categories: Category[]
  categoriesLoading?: boolean
  /** slug danh mục, chuỗi rỗng = tất cả */
  selectedCategory: string
  onCategoryChange: (slug: string) => void
  /** id khoảng giá, chuỗi rỗng = tất cả */
  selectedPriceRange: string
  onPriceRangeChange: (id: string) => void
  onClear: () => void
}

export default function ProductFilterSidebar({
  categories,
  categoriesLoading = false,
  selectedCategory,
  onCategoryChange,
  selectedPriceRange,
  onPriceRangeChange,
  onClear,
}: ProductFilterSidebarProps) {
  const hasFilter = selectedCategory !== '' || selectedPriceRange !== ''

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 800 }}>Bộ lọc</Typography>
        <Button size="small" onClick={onClear} disabled={!hasFilter}>
          Xóa lọc
        </Button>
      </Box>

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Danh mục
      </Typography>
      {categoriesLoading ? (
        <Box sx={{ pl: 1 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} width="70%" height={32} />
          ))}
        </Box>
      ) : (
        // BE lọc theo MỘT slug danh mục nên đây là radio, không phải checkbox
        <RadioGroup value={selectedCategory} onChange={(e) => onCategoryChange(e.target.value)}>
          <FormControlLabel value="" control={<Radio size="small" />} label="Tất cả" />
          {categories.map((category) => (
            <FormControlLabel
              key={category.id}
              value={category.slug}
              control={<Radio size="small" />}
              label={category.name}
            />
          ))}
        </RadioGroup>
      )}

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Khoảng giá
      </Typography>
      <RadioGroup value={selectedPriceRange} onChange={(e) => onPriceRangeChange(e.target.value)}>
        <FormControlLabel value="" control={<Radio size="small" />} label="Tất cả" />
        {PRICE_RANGES.map((range) => (
          <FormControlLabel
            key={range.id}
            value={range.id}
            control={<Radio size="small" />}
            label={range.label}
          />
        ))}
      </RadioGroup>
    </Box>
  )
}
