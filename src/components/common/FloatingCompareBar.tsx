import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { useCompare } from '../../context/CompareContext'
import { PRODUCTS } from '../../mocks/products'
import { CATEGORY_STYLE } from '../Product/categoryStyle'
import { BRAND } from '../../config/brand'

export default function FloatingCompareBar() {
  const navigate = useNavigate()
  const { compareIds, removeFromCompare, clearCompare } = useCompare()

  if (compareIds.length === 0) return null

  const products = compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <Box
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar,
        bgcolor: '#fff',
        borderTop: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 -4px 16px rgba(16,19,22,0.08)',
      }}
    >
      <Container sx={{ py: 1.5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', flex: 1 }}>
          {products.map((product) => {
            const style = CATEGORY_STYLE[product.category]
            const Icon = style.icon
            return (
              <Box key={product.id} sx={{ position: 'relative', width: 44, height: 44, borderRadius: 2, background: style.gradient }}>
                <Icon sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 22, color: 'rgba(255,255,255,0.85)' }} />
                <IconButton
                  size="small"
                  onClick={() => removeFromCompare(product.id)}
                  aria-label={`Bỏ ${product.name} khỏi so sánh`}
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    width: 18,
                    height: 18,
                    bgcolor: BRAND.ink,
                    color: '#fff',
                    '&:hover': { bgcolor: BRAND.ink },
                  }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 12 }} />
                </IconButton>
              </Box>
            )
          })}
          <Typography variant="body2" sx={{ color: 'text.secondary', ml: 1 }}>
            Đã chọn {products.length} sản phẩm để so sánh
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Button size="small" onClick={clearCompare}>
            Xóa tất cả
          </Button>
          <Button
            variant="contained"
            disabled={products.length < 2}
            onClick={() => navigate('/so-sanh')}
            sx={{ borderRadius: 999, px: 3 }}
          >
            So sánh ngay
          </Button>
        </Box>
      </Container>
    </Box>
  )
}
