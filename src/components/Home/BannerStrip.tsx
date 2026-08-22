import Box from '@mui/material/Box'
import BannerImage from './BannerImage'
import { useBanners } from '../../hooks/useBanners'
import type { BannerPosition } from '../../services/Banner/BannerTypes'

/**
 * Khung ảnh theo VỊ TRÍ, không theo chỗ gọi: đây là hình dạng admin nhắm tới
 * khi tải ảnh lên, nên để chỗ gọi tự khai thì mỗi nơi lại đặt một tỉ lệ khác.
 */
const ASPECT_RATIO: Record<BannerPosition, string> = {
  HERO: '1200 / 400',
  HORIZONTAL: '1200 / 240',
  LEFT: '160 / 400',
  RIGHT: '160 / 400',
}

interface BannerStripProps {
  position: BannerPosition
  /** Bề rộng thực tế của ô, px — chỉ thứ này mới là kiến thức của chỗ gọi. */
  width: number
}

/**
 * Cột/dải banner của một vị trí. Dùng chung queryKey với BannerRails nên cả
 * trang chủ vẫn chỉ có MỘT request banner. Không có banner ở vị trí đó thì ẩn
 * hẳn — trước đây chỗ này là khối khuyến mãi viết cứng mà admin không sửa được.
 *
 * Không tự bọc Container: trang quyết định bề ngang.
 */
export default function BannerStrip({ position, width }: BannerStripProps) {
  const banners = useBanners().byPosition[position]

  if (banners.length === 0) return null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: 2 }}>
      {banners.map((banner) => (
        <BannerImage
          key={banner.id}
          banner={banner}
          aspectRatio={ASPECT_RATIO[position]}
          width={width}
        />
      ))}
    </Box>
  )
}
