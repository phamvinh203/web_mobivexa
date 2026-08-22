import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Skeleton from '@mui/material/Skeleton'
import { alpha } from '@mui/material/styles'
import BrandLogo from './BrandLogo'
import ScrollRow from '../common/ScrollRow'
import { useBrands } from '../../hooks/useBrands'
import { BRAND } from '../../config/brand'

const LOGO_HEIGHT = 24
const CHIP_HEIGHT = 46

const chipSx = (selected: boolean) =>
  ({
    height: CHIP_HEIGHT,
    px: 2,
    minWidth: 84,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    cursor: 'pointer',
    // Nền phải sáng ở CẢ hai trạng thái: logo hãng do admin tải lên, cái thì
    // nền trong suốt cái thì nền trắng đặc, tô nền đậm là loại thứ hai hiện ra
    // thành khối trắng. Đánh dấu ô đang chọn bằng viền teal 2px (dùng shadow
    // inset nên không đội layout) thay vì đảo màu logo.
    bgcolor: selected ? alpha(BRAND.teal, 0.08) : '#fff',
    color: selected ? 'primary.dark' : 'text.primary',
    border: '1px solid',
    borderColor: selected ? 'primary.main' : 'divider',
    boxShadow: selected ? `inset 0 0 0 2px ${BRAND.teal}` : 'none',
    transition: 'background-color .2s, border-color .2s, box-shadow .2s',
    '&:hover': { borderColor: 'primary.main' },
  }) as const

interface BrandFilterRowProps {
  /** Slug đang chọn; chuỗi rỗng nghĩa là "Tất cả". */
  value: string
  onChange: (slug: string) => void
}

/**
 * Hàng logo thương hiệu để lọc. Nhiều hãng hơn bề ngang cột nên phải cuộn —
 * ScrollRow lo phần nút trượt và mép mờ.
 */
export default function BrandFilterRow({ value, onChange }: BrandFilterRowProps) {
  // Cùng queryKey với mọi chỗ khác nên không phát sinh request
  const { brands, isPending, isError } = useBrands()

  // Gọi brand hỏng thì ẩn cả hàng: chỉ còn mỗi chip "Tất cả" trông như cửa hàng
  // không có thương hiệu nào, sai mà lại không nói gì.
  if (isError) return null

  if (isPending) {
    return (
      <Box sx={{ display: 'flex', gap: 1, mb: 2.5, overflow: 'hidden' }}>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} variant="rounded" width={96} height={CHIP_HEIGHT} sx={{ borderRadius: 999, flexShrink: 0 }} />
        ))}
      </Box>
    )
  }

  return (
    <Box sx={{ mb: 2.5 }}>
      <ScrollRow gap={1} prevLabel="Xem thương hiệu trước" nextLabel="Xem thương hiệu tiếp theo">
        <Box
          component="button"
          type="button"
          onClick={() => onChange('')}
          aria-pressed={value === ''}
          sx={chipSx(value === '')}
        >
          <Typography component="span" variant="body2" sx={{ fontWeight: 700 }}>
            Tất cả
          </Typography>
        </Box>

        {brands.map((brand) => (
          <Box
            key={brand.id}
            component="button"
            type="button"
            onClick={() => onChange(brand.slug)}
            aria-pressed={value === brand.slug}
            aria-label={brand.name}
            sx={chipSx(value === brand.slug)}
          >
            <BrandLogo brand={brand} height={LOGO_HEIGHT} />
          </Box>
        ))}
      </ScrollRow>
    </Box>
  )
}
