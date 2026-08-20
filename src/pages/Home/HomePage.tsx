import { Link as RouterLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import HeroBanner from '../../components/Home/HeroBanner'
import CategoryQuickLinks from '../../components/Home/CategoryQuickLinks'
import TrustBadges from '../../components/Home/TrustBadges'
import ProductSection from '../../components/Home/ProductSection'
import { getFeaturedProducts, getProducts, productKeys } from '../../services/Product/ProductService'
import { BRAND } from '../../config/brand'

// resolveSort() bên BE mặc định đã là createdAt desc = 'newest', nên nếu để
// ALL_QUERY không sort thì hai section hiện y hệt nhau và tốn 2 request giống hệt.
// Cho "Tất cả sản phẩm" một thứ tự khác để request thứ hai có ý nghĩa.
const NEWEST_QUERY = { limit: 8, sort: 'newest' } as const
const ALL_QUERY = { limit: 12, sort: 'name_asc' } as const

export default function HomePage() {
  const featured = useQuery({ queryKey: productKeys.featured, queryFn: getFeaturedProducts })
  const newest = useQuery({
    queryKey: productKeys.list(NEWEST_QUERY),
    queryFn: () => getProducts(NEWEST_QUERY),
  })
  const all = useQuery({ queryKey: productKeys.list(ALL_QUERY), queryFn: () => getProducts(ALL_QUERY) })

  return (
    <Box sx={{ pb: 6 }}>
      <HeroBanner />
      <CategoryQuickLinks />
      <TrustBadges />

      <ProductSection
        title="Sản phẩm nổi bật"
        subtitle="Được yêu thích nhất tuần này"
        products={featured.data?.products ?? []}
        isLoading={featured.isPending}
        isError={featured.isError}
        onRetry={() => featured.refetch()}
      />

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
            to="/san-pham"
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ bgcolor: '#fff', color: BRAND.danger, borderRadius: 999, px: 3, flexShrink: 0, '&:hover': { bgcolor: 'grey.100' } }}
          >
            Khám phá ngay
          </Button>
        </Box>
      </Container>

      {/* BE chưa lưu soldCount nên không xếp được "bán chạy" — dùng hàng mới về thay */}
      <ProductSection
        title="Hàng mới về"
        subtitle="Vừa lên kệ tại Mobivexa"
        products={newest.data?.products ?? []}
        isLoading={newest.isPending}
        isError={newest.isError}
        onRetry={() => newest.refetch()}
      />
      <ProductSection
        title="Tất cả sản phẩm"
        products={all.data?.products ?? []}
        isLoading={all.isPending}
        isError={all.isError}
        onRetry={() => all.refetch()}
      />
    </Box>
  )
}
