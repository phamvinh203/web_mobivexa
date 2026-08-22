import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import BannerImage from './BannerImage'
import { useBanners } from '../../hooks/useBanners'
import { BRAND } from '../../config/brand'

/** Bề rộng thực tế của từng ô ở breakpoint lớn nhất, dùng xin ảnh vừa đủ. */
const HERO_WIDTH = 800
const SIDE_WIDTH = 400
/** Cột phải của layout chỉ có 2 chỗ — admin bật thêm cũng không tràn trang. */
const MAX_SIDE_BANNERS = 2

/**
 * Khối giới thiệu tĩnh, chỉ dùng khi admin chưa đặt banner HERO nào.
 * Cố ý là nội dung thương hiệu chung, không phải quảng cáo có giá/khuyến mãi —
 * thứ đó phải do admin đặt bằng banner thật, không thì sẽ cũ mà không ai sửa.
 */
function HeroFallback() {
  return (
    <Box
      sx={{
        height: '100%',
        borderRadius: 4,
        p: { xs: 3, md: 5 },
        minHeight: 260,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        color: '#fff',
        background: `linear-gradient(120deg, ${BRAND.ink} 0%, #1c2126 55%, ${BRAND.tealHover} 150%)`,
      }}
    >
      <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 700, letterSpacing: 1.5 }}>
        MOBIVEXA
      </Typography>
      <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, maxWidth: 480, fontSize: { xs: 32, md: 44 } }}>
        Công nghệ chính hãng
      </Typography>
      <Typography sx={{ mt: 1, color: 'grey.300', maxWidth: 420 }}>
        Điện thoại, laptop và phụ kiện — bảo hành đầy đủ, giao nhanh toàn quốc.
      </Typography>
      <Button
        component={RouterLink}
        to="/san-pham"
        variant="contained"
        color="primary"
        endIcon={<ArrowForwardRoundedIcon />}
        sx={{ mt: 3, alignSelf: 'flex-start', borderRadius: 999, px: 3 }}
      >
        Mua ngay
      </Button>
    </Box>
  )
}

export default function HeroBanner() {
  const { byPosition, isPending } = useBanners()

  const hero = byPosition.HERO[0]
  // Cột phải ghép LEFT rồi RIGHT — BE đã sắp sẵn theo sortOrder trong từng nhóm
  const sideBanners = [...byPosition.LEFT, ...byPosition.RIGHT].slice(0, MAX_SIDE_BANNERS)

  // Một layout duy nhất, chỉ đổi phần lá — trước đây nhánh loading dựng lại cả
  // khung nên sửa bố cục phải sửa hai chỗ mới khỏi nhảy trang lúc tải.
  return (
    <Container sx={{ pt: 3 }}>
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2 }}>
          {isPending ? (
            <Skeleton variant="rounded" sx={{ minHeight: 260, height: '100%' }} />
          ) : hero ? (
            <BannerImage banner={hero} aspectRatio="16 / 9" width={HERO_WIDTH} minHeight={260} loading="eager" />
          ) : (
            <HeroFallback />
          )}
        </Box>

        {(isPending || sideBanners.length > 0) && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
            {isPending
              ? [0, 1].map((i) => <Skeleton key={i} variant="rounded" sx={{ flex: 1, minHeight: 120 }} />)
              : sideBanners.map((banner) => (
                  <Box key={banner.id} sx={{ flex: 1 }}>
                    <BannerImage banner={banner} aspectRatio="16 / 9" width={SIDE_WIDTH} minHeight={120} />
                  </Box>
                ))}
          </Box>
        )}
      </Box>
    </Container>
  )
}
