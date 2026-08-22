import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import HeroBanner from '../../components/Home/HeroBanner'
import CategoryQuickLinks from '../../components/Home/CategoryQuickLinks'
import TrustBadges from '../../components/Home/TrustBadges'
import BannerStrip from '../../components/Home/BannerStrip'
import ProductSection from '../../components/Home/ProductSection'
import { getFeaturedProducts, getProducts, productKeys } from '../../services/Product/ProductService'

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

      <BannerStrip />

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
