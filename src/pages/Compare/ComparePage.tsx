import { Link as RouterLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CompareRoundedIcon from '@mui/icons-material/CompareRounded'
import { useCompare } from '../../context/CompareContext'
import { PRODUCTS } from '../../mocks/products'
import { CATEGORY_SPECS } from '../../mocks/productSpecs'
import { CATEGORY_STYLE } from '../../components/Product/categoryStyle'
import EmptyState from '../../components/common/EmptyState'
import { formatSoldCount, formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

const LABEL_COL_WIDTH = 160
const PRODUCT_COL_WIDTH = 220

export default function ComparePage() {
  const { compareIds, removeFromCompare, clearCompare } = useCompare()
  const products = compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p))

  if (products.length < 2) {
    return (
      <Container>
        <EmptyState
          icon={CompareRoundedIcon}
          title="Chưa đủ sản phẩm để so sánh"
          description="Chọn ít nhất 2 sản phẩm cùng danh mục bằng biểu tượng so sánh trên sản phẩm."
          actionLabel="Khám phá sản phẩm"
          actionTo="/san-pham"
        />
      </Container>
    )
  }

  const specLabels = CATEGORY_SPECS[products[0].category]
  const gridTemplateColumns = `${LABEL_COL_WIDTH}px repeat(${products.length}, ${PRODUCT_COL_WIDTH}px)`

  const rowSx = { display: 'grid', gridTemplateColumns, borderBottom: '1px solid', borderColor: 'divider' }
  const labelCellSx = {
    position: 'sticky' as const,
    left: 0,
    bgcolor: BRAND.paper,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    px: 2,
    py: 1.5,
    fontWeight: 700,
    color: 'text.secondary',
    fontSize: 14,
  }
  const valueCellSx = { display: 'flex', alignItems: 'center', px: 2, py: 1.5 }

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          So sánh sản phẩm
        </Typography>
        <Button onClick={clearCompare}>Xóa tất cả</Button>
      </Box>

      <Box sx={{ overflowX: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
        <Box sx={{ minWidth: LABEL_COL_WIDTH + products.length * PRODUCT_COL_WIDTH }}>
          <Box sx={rowSx}>
            <Box sx={labelCellSx}>Sản phẩm</Box>
            {products.map((product) => {
              const style = CATEGORY_STYLE[product.category]
              const Icon = style.icon
              return (
                <Box key={product.id} sx={{ ...valueCellSx, flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                    <IconButton size="small" onClick={() => removeFromCompare(product.id)} aria-label={`Bỏ ${product.name}`}>
                      <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box
                    component={RouterLink}
                    to={`/san-pham/${product.id}`}
                    sx={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      borderRadius: 2,
                      background: style.gradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.85)' }} />
                  </Box>
                  <Typography
                    component={RouterLink}
                    to={`/san-pham/${product.id}`}
                    sx={{ fontWeight: 700, textDecoration: 'none', color: 'text.primary', '&:hover': { color: 'primary.main' } }}
                  >
                    {product.name}
                  </Typography>
                </Box>
              )
            })}
          </Box>

          <Box sx={rowSx}>
            <Box sx={labelCellSx}>Giá bán</Box>
            {products.map((product) => (
              <Box key={product.id} sx={{ ...valueCellSx, flexDirection: 'column', alignItems: 'flex-start' }}>
                <Typography sx={{ fontWeight: 800, color: 'error.main' }}>{formatVND(product.price)}</Typography>
                {product.originalPrice && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', textDecoration: 'line-through' }}>
                    {formatVND(product.originalPrice)}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>

          <Box sx={rowSx}>
            <Box sx={labelCellSx}>Đánh giá</Box>
            {products.map((product) => (
              <Box key={product.id} sx={{ ...valueCellSx, gap: 0.5 }}>
                <StarRoundedIcon sx={{ fontSize: 18, color: '#F5A623' }} />
                <Typography variant="body2">
                  {product.rating} · Đã bán {formatSoldCount(product.soldCount)}
                </Typography>
              </Box>
            ))}
          </Box>

          {specLabels.map((spec) => (
            <Box key={spec.label} sx={rowSx}>
              <Box sx={labelCellSx}>{spec.label}</Box>
              {products.map((product) => (
                <Box key={product.id} sx={valueCellSx}>
                  <Typography variant="body2">{spec.value}</Typography>
                </Box>
              ))}
            </Box>
          ))}

          <Box sx={{ display: 'grid', gridTemplateColumns }}>
            <Box sx={{ ...labelCellSx, borderBottom: 'none' }} />
            {products.map((product) => (
              <Box key={product.id} sx={{ ...valueCellSx, py: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => toast.success(`Đã thêm "${product.name}" vào giỏ hàng`)}
                  sx={{ borderRadius: 999 }}
                >
                  Thêm vào giỏ
                </Button>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Container>
  )
}
