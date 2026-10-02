import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useQueries } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import Skeleton from '@mui/material/Skeleton'
import Alert from '@mui/material/Alert'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded'
import EmptyState from '../../components/common/EmptyState'
import { useCompare } from '../../context/CompareContext'
import { productDetailQuery } from '../../services/Product/ProductService'
import { cloudinaryThumb, getCoverImageUrl, getDisplayPrice } from '../../services/Product/productHelpers'
import { buildCompareRows } from '../../services/Product/compareRows'
import type { ProductDetail } from '../../services/Product/ProductTypes'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import { productPath } from '../../config/routes'

/** Cột nhãn bên trái đủ rộng cho "Kích thước màn hình" mà không xuống dòng. */
const LABEL_WIDTH = 160
const COLUMN_WIDTH = 220
const COVER_WIDTH = 400

export default function ComparePage() {
  const { items, removeFromCompare, clearCompare } = useCompare()
  const [onlyDifferences, setOnlyDifferences] = useState(false)

  // Cùng options với trang chi tiết (kể cả retry: false), nên sản phẩm vừa xem
  // xong rồi bấm so sánh thì đọc thẳng từ cache, không gọi lại.
  const results = useQueries({ queries: items.map((item) => productDetailQuery(item.slug)) })

  if (items.length === 0) {
    return (
      <Container sx={{ py: 4 }}>
        <EmptyState
          icon={CompareArrowsRoundedIcon}
          title="Chưa có sản phẩm nào để so sánh"
          description="Bấm biểu tượng so sánh trên sản phẩm để thêm vào đây."
          actionLabel="Xem sản phẩm"
          actionTo="/san-pham"
        />
      </Container>
    )
  }

  if (results.some((result) => result.isPending)) {
    return (
      <Container sx={{ py: 4 }}>
        <Skeleton width={240} height={48} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={420} />
      </Container>
    )
  }

  // Hỏng là chuyện của TỪNG sản phẩm, không phải của cả trang: BE trả 404 cho cả
  // slug sai lẫn hàng vừa bị ngừng bán, mà một món chết thì ba món còn lại vẫn so
  // được. Gộp thành một màn lỗi còn nhốt luôn khách: khay so sánh tự ẩn ở trang
  // này, nên chẳng còn nút nào để bỏ cái món đang làm hỏng bảng ra.
  const products = results
    .map((result) => result.data?.product)
    .filter((product): product is ProductDetail => product !== undefined)

  const deadItems = items.filter((_, index) => results[index].isError)

  const rows = buildCompareRows(products)
  const visibleRows = onlyDifferences ? rows.filter((row) => row.differs) : rows

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          So sánh sản phẩm
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {products.length > 1 && (
            <FormControlLabel
              control={
                <Switch
                  checked={onlyDifferences}
                  onChange={(event) => setOnlyDifferences(event.target.checked)}
                />
              }
              label="Chỉ điểm khác biệt"
            />
          )}
          <Button size="small" onClick={clearCompare}>
            Xoá tất cả
          </Button>
        </Box>
      </Box>

      {deadItems.length > 0 && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => deadItems.forEach((item) => removeFromCompare(item.slug))}
            >
              Bỏ khỏi so sánh
            </Button>
          }
        >
          {deadItems.map((item) => item.name).join(', ')} không còn bán nên không đưa vào bảng được.
        </Alert>
      )}

      {products.length === 0 ? (
        <Typography sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
          Không còn sản phẩm nào để so sánh.
        </Typography>
      ) : (
        /* Bảng cuộn ngang trong khung của nó — trang không bao giờ cuộn ngang */
        <Box sx={{ overflowX: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: '#fff' }}>
          <Box sx={{ minWidth: LABEL_WIDTH + products.length * COLUMN_WIDTH }}>
            <Box sx={{ display: 'flex', borderBottom: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ width: LABEL_WIDTH, flexShrink: 0 }} />
              {products.map((product) => (
                <CompareProductCell
                  key={product.slug}
                  product={product}
                  onRemove={() => removeFromCompare(product.slug)}
                />
              ))}
            </Box>

            {visibleRows.length === 0 ? (
              <Typography sx={{ color: 'text.secondary', p: 3, textAlign: 'center' }}>
                Các sản phẩm này giống nhau ở mọi thông số được khai.
              </Typography>
            ) : (
              visibleRows.map((row, index) => (
                <Box
                  key={row.label}
                  sx={{
                    display: 'flex',
                    borderBottom: index === visibleRows.length - 1 ? 'none' : '1px solid',
                    borderColor: 'divider',
                    // Kẻ vằn để mắt bám đúng dòng khi bảng phải cuộn ngang
                    bgcolor: index % 2 === 0 ? BRAND.paper : '#fff',
                  }}
                >
                  <Box sx={{ width: LABEL_WIDTH, flexShrink: 0, p: 1.5 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      {row.label}
                    </Typography>
                  </Box>

                  {row.values.map((value, column) => (
                    <Box key={products[column].slug} sx={{ width: COLUMN_WIDTH, flexShrink: 0, p: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: row.differs ? 700 : 400 }}>
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ))
            )}
          </Box>
        </Box>
      )}
    </Container>
  )
}

interface CompareProductCellProps {
  product: ProductDetail
  onRemove: () => void
}

/** Ô đầu cột: ảnh, tên, giá — phần duy nhất trong bảng có tính toán riêng. */
function CompareProductCell({ product, onRemove }: CompareProductCellProps) {
  const price = getDisplayPrice(product)
  const coverUrl = getCoverImageUrl(product)

  return (
    <Box sx={{ width: COLUMN_WIDTH, flexShrink: 0, p: 2, position: 'relative' }}>
      <IconButton
        size="small"
        onClick={onRemove}
        aria-label={`Bỏ ${product.name} khỏi so sánh`}
        sx={{ position: 'absolute', top: 4, right: 4 }}
      >
        <CloseRoundedIcon fontSize="small" />
      </IconButton>

      <Box
        sx={{
          position: 'relative',
          aspectRatio: '1 / 1',
          bgcolor: BRAND.paper,
          borderRadius: 2,
          overflow: 'hidden',
          mb: 1,
        }}
      >
        {coverUrl ? (
          <Box
            component="img"
            src={cloudinaryThumb(coverUrl, COVER_WIDTH)}
            alt={product.name}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        ) : (
          <ImageNotSupportedOutlinedIcon
            sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 40, color: 'text.disabled' }}
          />
        )}
      </Box>

      <Typography
        component={RouterLink}
        to={productPath(product.slug)}
        variant="body2"
        sx={{
          fontWeight: 700,
          textDecoration: 'none',
          color: 'text.primary',
          display: 'block',
          '&:hover': { color: 'primary.main' },
        }}
      >
        {product.name}
      </Typography>

      {price && (
        <Typography sx={{ fontWeight: 800, color: 'error.main', mt: 0.5 }}>
          {formatVND(price.salePrice)}
        </Typography>
      )}
    </Box>
  )
}
