import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import ProductCard from '../Product/ProductCard'
import type { Product } from '../../mocks/products'

interface ProductSectionProps {
  title: string
  subtitle?: string
  products: Product[]
  viewAllTo?: string
}

export default function ProductSection({ title, subtitle, products, viewAllTo = '/san-pham' }: ProductSectionProps) {
  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', mb: 2.5, gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Link component={RouterLink} to={viewAllTo} underline="hover" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
          Xem tất cả
        </Link>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2 }}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Box>
    </Container>
  )
}
