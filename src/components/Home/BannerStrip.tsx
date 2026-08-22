import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import BannerImage from './BannerImage'
import { useBanners } from '../../hooks/useBanners'

/**
 * Dải banner ngang giữa trang. Dùng chung queryKey với HeroBanner nên không
 * phát sinh request thứ hai. Chưa có banner HORIZONTAL thì ẩn hẳn — trước đây
 * chỗ này là một khối khuyến mãi viết cứng mà admin không sửa được.
 */
export default function BannerStrip() {
  const banners = useBanners().byPosition.HORIZONTAL

  if (banners.length === 0) return null

  return (
    <Container sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {banners.map((banner) => (
          <BannerImage key={banner.id} banner={banner} aspectRatio="1200 / 240" width={1200} />
        ))}
      </Box>
    </Container>
  )
}
