import Box from '@mui/material/Box'
import type { ResponsiveStyleValue } from '@mui/system'
import { BRAND } from '../../config/brand'

interface LogoProps {
  /**
   * Chiều cao ô icon, px. Nhận cả object theo breakpoint như mọi giá trị `sx`
   * khác. Chữ và khoảng cách tính bằng `em` nên giãn theo, không cần prop riêng.
   */
  height?: ResponsiveStyleValue<number>
}

/**
 * Lockup icon + chữ. Chữ dựng bằng text chứ không nằm trong file SVG: SVG nạp
 * qua <img> là document riêng, không đọc được font của trang, nên chữ trong file
 * rơi về font mặc định của từng máy.
 *
 * Tỉ lệ lấy từ lockup gốc, quy về chiều cao ô icon: cỡ chữ 0.4375, cách 0.19.
 */
export default function Logo({ height = 32 }: LogoProps) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.19em',
        fontSize: height,
        lineHeight: 1,
        color: BRAND.ink,
        whiteSpace: 'nowrap',
      }}
    >
      <Box component="img" src="/icon_logo_mobivexa.svg" alt="" sx={{ display: 'block', height: '1em' }} />
      <Box component="span" sx={{ fontSize: '0.4375em', fontWeight: 800, letterSpacing: '-0.01em' }}>
        Mobivexa
      </Box>
    </Box>
  )
}
