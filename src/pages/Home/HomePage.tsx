import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import HeroPhones, { HERO_COUNT } from '../../components/Home/HeroPhones'
import TrustBadges from '../../components/Home/TrustBadges'
import BannerStrip from '../../components/Home/BannerStrip'
import BrandStrip from '../../components/Home/BrandStrip'
import CategorySection from '../../components/Home/CategorySection'
import BannerRails from '../../components/Home/BannerRails'
import ProductSection from '../../components/Home/ProductSection'
import PriceRangeSection from '../../components/Home/PriceRangeSection'
import TagSection from '../../components/Home/TagSection'
import AllProductsSection from '../../components/Home/AllProductsSection'
import BlogSection from '../../components/Home/BlogSection'
import Reveal from '../../components/common/Reveal'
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
  // Hero cần đủ máy xếp quanh vòng: ưu tiên featured, thiếu thì bù bằng hàng mới về
  const heroProducts = [...featuredProducts, ...(newest.data?.products ?? [])]
    .filter((p, i, all) => all.findIndex((q) => q.id === p.id) === i)
    .slice(0, HERO_COUNT)

  // Bề ngang do TRANG quyết định, không phải từng khối. Hai ngoại lệ: hero phủ
  // rộng hết màn hình, và TrustBadges tự bọc Container để kéo ngược lên đè mép
  // dưới hero.
  return (
    <Box sx={{ pb: 6 }}>
      <HeroPhones products={heroProducts} isPending={featured.isPending || newest.isPending} />
      <TrustBadges />

      <Container sx={{ pt: 2 }}>
        {/* Banner HERO của admin không còn chỗ trong hero nữa nên xuống thành dải ngang */}
        <BannerStrip position="HERO" width={FULL_WIDTH} />
        <Reveal>
          <Box sx={{ py: 4 }}>
            <BrandStrip />
          </Box>
        </Reveal>
        <Reveal>
          <CategorySection />
        </Reveal>
      </Container>

      {/* Từ đây trở xuống có cột banner LEFT/RIGHT kẹp hai bên nếu admin tạo */}
      <BannerRails>
        <Reveal>
          <ProductSection
            eyebrow="Nổi bật"
            title="Sản phẩm nổi bật"
            subtitle="Được yêu thích nhất tuần này"
            products={featuredProducts}
            isLoading={featured.isPending}
            isError={featured.isError}
            onRetry={() => featured.refetch()}
          />
        </Reveal>

        <Reveal>
          <PriceRangeSection />
        </Reveal>

        {/* BE chưa lưu soldCount nên không xếp được "bán chạy" — dùng hàng mới về thay */}
        <Reveal>
          <ProductSection
            eyebrow="Mới về"
            title="Hàng mới về"
            subtitle="Vừa lên kệ tại Mobivexa"
            products={newest.data?.products ?? []}
            isLoading={newest.isPending}
            isError={newest.isError}
            onRetry={() => newest.refetch()}
            viewAllTo="/san-pham?sort=newest"
          />
        </Reveal>

        <BannerStrip position="HORIZONTAL" width={RAILED_WIDTH} />

        <Reveal>
          <TagSection />
        </Reveal>

        <Reveal>
          <AllProductsSection />
        </Reveal>
      </BannerRails>

      <Container>
        <Reveal>
          <BlogSection />
        </Reveal>
      </Container>
    </Box>
  )
}
