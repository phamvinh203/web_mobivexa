import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { CATEGORIES } from '../../mocks/categories'

export interface PriceRange {
  id: string
  label: string
  min: number
  max: number | null
}

export const PRICE_RANGES: PriceRange[] = [
  { id: 'under-5', label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { id: '5-10', label: '5 - 10 triệu', min: 5000000, max: 10000000 },
  { id: '10-20', label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { id: '20-30', label: '20 - 30 triệu', min: 20000000, max: 30000000 },
  { id: 'over-30', label: 'Trên 30 triệu', min: 30000000, max: null },
]

interface ProductFilterSidebarProps {
  selectedCategories: string[]
  onToggleCategory: (id: string) => void
  selectedPriceRanges: string[]
  onTogglePriceRange: (id: string) => void
  onClear: () => void
}

export default function ProductFilterSidebar({
  selectedCategories,
  onToggleCategory,
  selectedPriceRanges,
  onTogglePriceRange,
  onClear,
}: ProductFilterSidebarProps) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 800 }}>Bộ lọc</Typography>
        <Button size="small" onClick={onClear}>
          Xóa lọc
        </Button>
      </Box>

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Danh mục
      </Typography>
      <FormGroup>
        {CATEGORIES.map((category) => (
          <FormControlLabel
            key={category.id}
            control={
              <Checkbox
                size="small"
                checked={selectedCategories.includes(category.id)}
                onChange={() => onToggleCategory(category.id)}
              />
            }
            label={category.name}
          />
        ))}
      </FormGroup>

      <Divider sx={{ my: 1.5 }} />

      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Khoảng giá
      </Typography>
      <FormGroup>
        {PRICE_RANGES.map((range) => (
          <FormControlLabel
            key={range.id}
            control={
              <Checkbox
                size="small"
                checked={selectedPriceRanges.includes(range.id)}
                onChange={() => onTogglePriceRange(range.id)}
              />
            }
            label={range.label}
          />
        ))}
      </FormGroup>
    </Box>
  )
}
