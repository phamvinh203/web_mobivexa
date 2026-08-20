import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { BRAND } from '../../config/brand'

const SIDE_BANNERS = [
  { title: 'Laptop giảm đến 20%', subtitle: 'Học tập & làm việc', gradient: 'linear-gradient(135deg,#4A8FE0,#1B3F73)', to: '/danh-muc/laptop' },
  { title: 'Phụ kiện chính hãng', subtitle: 'Mua 2 giảm 10%', gradient: 'linear-gradient(135deg,#E0B65C,#8C6A20)', to: '/danh-muc/accessory' },
]

export default function HeroBanner() {
  return (
    <Container sx={{ pt: 3 }}>
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box
          sx={{
            flex: 2,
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
            BỘ SƯU TẬP MỚI
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, maxWidth: 480, fontSize: { xs: 32, md: 44 } }}>
            iPhone 15 Pro Max
          </Typography>
          <Typography sx={{ mt: 1, color: 'grey.300', maxWidth: 420 }}>
            Ưu đãi đến 3.000.000₫ khi thu cũ đổi mới. Số lượng có hạn.
          </Typography>
          <Button
            component={RouterLink}
            to="/san-pham/p1"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ mt: 3, alignSelf: 'flex-start', borderRadius: 999, px: 3 }}
          >
            Mua ngay
          </Button>
        </Box>

        <Box sx={{ flex: 1, display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
          {SIDE_BANNERS.map((banner) => (
            <Box
              key={banner.title}
              component={RouterLink}
              to={banner.to}
              sx={{
                flex: 1,
                borderRadius: 4,
                p: 3,
                minHeight: 120,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                color: '#fff',
                textDecoration: 'none',
                background: banner.gradient,
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>{banner.title}</Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                {banner.subtitle}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Container>
  )
}
