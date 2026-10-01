import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import SectionHeading from './SectionHeading'
import { PRICE_RANGES } from '../../config/priceRanges'
import { BRAND } from '../../config/brand'

/**
 * Khối tối thứ 2 của trang để tạo nhịp sáng/tối sau hero. Nằm trong BannerRails
 * nên là panel bo góc chứ không phủ rộng. Dữ liệu tĩnh, không gọi API — trang
 * danh sách đọc `?price=` theo đúng id trong PRICE_RANGES.
 */
export default function PriceRangeSection() {
  return (
    <Box
      component="section"
      sx={{
        my: 4,
        p: { xs: 2.5, md: 4 },
        borderRadius: 4,
        color: '#fff',
        bgcolor: BRAND.ink,
        backgroundImage: `radial-gradient(70% 90% at 100% 0%, ${alpha(BRAND.teal, 0.3)} 0%, transparent 60%)`,
      }}
    >
      <SectionHeading dark eyebrow="Tầm giá" title="Mua theo ngân sách" subtitle="Chọn khoảng giá, xem ngay máy phù hợp" />

      <Box
        data-stagger
        sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' }, gap: 1.5 }}
      >
        {PRICE_RANGES.map((range) => (
          <Box
            key={range.id}
            component={RouterLink}
            to={`/san-pham?price=${range.id}`}
            sx={{
              py: 2,
              px: 1.5,
              textAlign: 'center',
              borderRadius: 3,
              color: '#fff',
              textDecoration: 'none',
              border: '1px solid rgba(255,255,255,.18)',
              bgcolor: 'rgba(255,255,255,.04)',
              transition: 'border-color .2s, background-color .2s, box-shadow .2s',
              // 5 ô trên lưới 2 cột: ô cuối trải hết hàng thay vì đứng lẻ
              '&:last-child': { gridColumn: { xs: 'span 2', sm: 'auto' } },
              '&:hover, &:focus-visible': {
                borderColor: BRAND.teal,
                bgcolor: alpha(BRAND.teal, 0.12),
                boxShadow: `0 0 24px ${alpha(BRAND.teal, 0.35)}`,
              },
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>{range.label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
