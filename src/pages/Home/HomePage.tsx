import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import HeroBanner from '../../components/Home/HeroBanner'
import CategoryQuickLinks from '../../components/Home/CategoryQuickLinks'
import TrustBadges from '../../components/Home/TrustBadges'
import ProductSection from '../../components/Home/ProductSection'
import { PRODUCTS } from '../../mocks/products'
import { BRAND } from '../../config/brand'

const FEATURED = PRODUCTS.slice(0, 8)
const BEST_SELLERS = [...PRODUCTS].sort((a, b) => b.soldCount - a.soldCount).slice(0, 8)

export default function HomePage() {
  return (
    <Box sx={{ pb: 6 }}>
      <HeroBanner />
      <CategoryQuickLinks />
      <TrustBadges />

      <ProductSection title="Sản phẩm nổi bật" subtitle="Được yêu thích nhất tuần này" products={FEATURED} />

      <Container sx={{ py: 2 }}>
        <Box
          sx={{
            borderRadius: 4,
            p: { xs: 3, md: 5 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            color: '#fff',
            background: `linear-gradient(120deg, ${BRAND.danger} 0%, #8C2626 100%)`,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Giảm đến 50% — Laptop chính hãng
            </Typography>
            <Typography sx={{ mt: 0.5, color: 'rgba(255,255,255,0.85)' }}>
              Áp dụng đến hết tuần này, số lượng có hạn.
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/danh-muc/laptop"
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ bgcolor: '#fff', color: BRAND.danger, borderRadius: 999, px: 3, flexShrink: 0, '&:hover': { bgcolor: 'grey.100' } }}
          >
            Khám phá ngay
          </Button>
        </Box>
      </Container>

      <ProductSection title="Bán chạy nhất" subtitle="Khách hàng mua nhiều nhất" products={BEST_SELLERS} />
      <ProductSection title="Tất cả sản phẩm" products={PRODUCTS} />
    </Box>
  )
}
