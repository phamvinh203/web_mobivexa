import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import BannerStrip from './BannerStrip'
import { useBanners } from '../../hooks/useBanners'
import type { BannerPosition } from '../../services/Banner/BannerTypes'
import { HEADER_HEIGHT } from '../../config/layout'

/** Cột hẹp: 2 cột 160px + khoảng cách vẫn chừa đủ cho lưới 3 card 200px. */
const RAIL_WIDTH = 160

function Rail({ position }: { position: BannerPosition }) {
  return (
    <Box
      sx={{
        // Ẩn dưới lg: bóp thêm hai cột nữa thì lưới sản phẩm chỉ còn 1–2 card
        display: { xs: 'none', lg: 'block' },
        width: RAIL_WIDTH,
        flexShrink: 0,
        position: 'sticky',
        top: HEADER_HEIGHT + 16,
      }}
    >
      <BannerStrip position={position} width={RAIL_WIDTH} />
    </Box>
  )
}

/**
 * Kẹp banner LEFT/RIGHT hai bên phần nội dung, dính theo cuộn.
 *
 * Chỉ dựng cột khi admin có banner ở vị trí đó — không có thì lưới sản phẩm
 * chiếm trọn bề ngang chứ không để lại rãnh trống. Vì cột ăn vào bề ngang của
 * Container nên phần nội dung phải nằm BÊN TRONG component này.
 */
export default function BannerRails({ children }: { children: ReactNode }) {
  const { byPosition } = useBanners()

  return (
    <Container sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
      {byPosition.LEFT.length > 0 && <Rail position="LEFT" />}
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      {byPosition.RIGHT.length > 0 && <Rail position="RIGHT" />}
    </Container>
  )
}
