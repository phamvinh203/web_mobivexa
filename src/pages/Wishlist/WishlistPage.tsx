import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import ProductCard from '../../components/Product/ProductCard'
import EmptyState from '../../components/common/EmptyState'
import { useWishlist } from '../../context/WishlistContext'
import { PRODUCTS } from '../../mocks/products'

export default function WishlistPage() {
  const { wishlistIds } = useWishlist()
  const products = PRODUCTS.filter((p) => wishlistIds.includes(p.id))

  if (products.length === 0) {
    return (
      <Container>
        <EmptyState
          icon={FavoriteBorderRoundedIcon}
          title="Danh sách yêu thích đang trống"
          description="Nhấn biểu tượng trái tim trên sản phẩm để lưu vào đây."
          actionLabel="Khám phá sản phẩm"
          actionTo="/san-pham"
        />
      </Container>
    )
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Sản phẩm yêu thích ({products.length})
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2 }}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Box>
    </Container>
  )
}
