import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import { BRAND } from '../../config/brand'
import { STORE_CONTACT } from '../../config/store'
import { useCategories } from '../../hooks/useCategories'
import { categoryPath } from '../../config/routes'

const SUPPORT_LINKS = ['Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Chính sách bảo hành', 'Câu hỏi thường gặp']

export default function Footer() {
  const { categories } = useCategories()

  return (
    <Box component="footer" sx={{ bgcolor: BRAND.ink, color: '#fff', mt: 8 }}>
      <Container sx={{ py: 6, display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between' }}>
        <Box sx={{ maxWidth: 280 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: BRAND.teal, mb: 1 }}>
            Mobivexa
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.400' }}>
            Điện thoại, laptop và phụ kiện công nghệ chính hãng — giá tốt, giao nhanh, bảo hành tận tâm.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 1.5 }}>
            <Link component={RouterLink} to="/gioi-thieu" underline="hover" sx={{ color: 'grey.400', '&:hover': { color: '#fff' } }}>
              Giới thiệu
            </Link>
            <Link component={RouterLink} to="/tin-tuc" underline="hover" sx={{ color: 'grey.400', '&:hover': { color: '#fff' } }}>
              Tin tức
            </Link>
          </Box>
        </Box>

        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
            Danh mục
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {categories.map((category) => (
              <Link
                key={category.id}
                component={RouterLink}
                to={categoryPath(category.slug)}
                underline="hover"
                sx={{ color: 'grey.400', '&:hover': { color: '#fff' } }}
              >
                {category.name}
              </Link>
            ))}
          </Box>
        </Box>

        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
            Hỗ trợ khách hàng
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {SUPPORT_LINKS.map((label) => (
              <Link key={label} href="#" underline="hover" sx={{ color: 'grey.400', '&:hover': { color: '#fff' } }}>
                {label}
              </Link>
            ))}
          </Box>
        </Box>

        <Box>
          <Link
            component={RouterLink}
            to="/lien-he"
            underline="hover"
            variant="subtitle2"
            sx={{ display: 'block', fontWeight: 700, mb: 1.5, color: '#fff', '&:hover': { color: BRAND.teal } }}
          >
            Liên hệ
          </Link>
          <Typography variant="body2" sx={{ color: 'grey.400' }}>
            {STORE_CONTACT.hotline}
            <br />
            {STORE_CONTACT.email}
            <br />
            {STORE_CONTACT.address}
          </Typography>
        </Box>
      </Container>

      <Box sx={{ borderTop: '1px solid', borderColor: 'rgba(255,255,255,0.1)' }}>
        <Container sx={{ py: 2 }}>
          <Typography variant="body2" sx={{ color: 'grey.500', textAlign: 'center' }}>
            © {new Date().getFullYear()} Mobivexa. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  )
}
