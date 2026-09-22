import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import BrandLogo from './BrandLogo'
import type { Brand } from '../../services/Brand/BrandTypes'

export const PILL_WIDTH = 148
export const PILL_HEIGHT = 76
const LOGO_HEIGHT = 40

interface BrandPillProps {
  brand: Brand
  /**
   * Bản nhân bản để lấp mắt xích của dải chạy: không dựng thành link, vì nó đã
   * bị aria-hidden mà link ẩn vẫn focus được bằng script thì công cụ a11y bắt lỗi.
   */
  decorative?: boolean
}

const pillSx = {
  width: PILL_WIDTH,
  height: PILL_HEIGHT,
  flexShrink: 0,
  px: 2,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: '#fff',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 3,
  color: 'text.primary',
  textDecoration: 'none',
  transition: 'border-color .2s, box-shadow .2s',
  '&:hover': { borderColor: 'primary.main', boxShadow: 3 },
} as const

/** Ô logo thương hiệu dẫn tới danh sách đã lọc theo brand (BE lọc theo SLUG). */
export default function BrandPill({ brand, decorative = false }: BrandPillProps) {
  const linkProps = decorative
    ? {}
    : {
        component: RouterLink,
        to: `/san-pham?brand=${brand.slug}`,
        'aria-label': `Xem sản phẩm ${brand.name}`,
      }

  return (
    <Box {...linkProps} sx={pillSx}>
      <BrandLogo brand={brand} height={LOGO_HEIGHT} />
    </Box>
  )
}
