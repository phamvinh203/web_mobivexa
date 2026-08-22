import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import HeroPhones, { HERO_COUNT } from '../../components/Home/HeroPhones'
import BrandStrip from '../../components/Home/BrandStrip'
import TrustBadges from '../../components/Home/TrustBadges'
import BannerStrip from '../../components/Home/BannerStrip'
import BannerRails from '../../components/Home/BannerRails'
import ProductSection from '../../components/Home/ProductSection'
import AllProductsSection from '../../components/Home/AllProductsSection'
import { getFeaturedProducts, getProducts, productKeys } from '../../services/Product/ProductService'

const NEWEST_QUERY = { limit: 8, sort: 'newest' } as const

/** Bề rộng cột nội dung ở màn hình lớn nhất — để xin ảnh banner vừa đủ. */
const FULL_WIDTH = 1152
const RAILED_WIDTH = 800

export default function HomePage() {
  const featured = useQuery({ queryKey: productKeys.featured, queryFn: getFeaturedProducts })
  const newest = useQuery({
    queryKey: productKeys.list(NEWEST_QUERY),
    queryFn: () => getProducts(NEWEST_QUERY),
  })

  const featuredProducts = featured.data?.products ?? []

  // Bề ngang do TRANG quyết định, không phải từng khối: TrustBadges là ngoại lệ
  // duy nhất tự bọc Container vì nền của nó phải tràn hết mép màn hình.
  return (
    <Box sx={{ pb: 6 }}>
      <Container sx={{ pt: 3 }}>
        <HeroPhones products={featuredProducts.slice(0, HERO_COUNT)} isPending={featured.isPending} />
        {/* Banner HERO của admin không còn chỗ trong hero nữa nên xuống thành dải ngang */}
        <BannerStrip position="HERO" width={FULL_WIDTH} />
      </Container>

      <Container sx={{ py: 4 }}>
        <BrandStrip />
      </Container>

      <TrustBadges />

      {/* Từ đây trở xuống có cột banner LEFT/RIGHT kẹp hai bên nếu admin tạo */}
      <BannerRails>
        <ProductSection
          title="Sản phẩm nổi bật"
          subtitle="Được yêu thích nhất tuần này"
          products={featuredProducts}
          isLoading={featured.isPending}
          isError={featured.isError}
          onRetry={() => featured.refetch()}
        />

        <BannerStrip position="HORIZONTAL" width={RAILED_WIDTH} />

        {/* BE chưa lưu soldCount nên không xếp được "bán chạy" — dùng hàng mới về thay */}
        <ProductSection
          title="Hàng mới về"
          subtitle="Vừa lên kệ tại Mobivexa"
          products={newest.data?.products ?? []}
          isLoading={newest.isPending}
          isError={newest.isError}
          onRetry={() => newest.refetch()}
          viewAllTo="/san-pham?sort=newest"
        />

        <AllProductsSection />
      </BannerRails>
    </Box>
  )
}
