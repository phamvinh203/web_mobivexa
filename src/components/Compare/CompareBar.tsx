import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ProductThumb from '../common/ProductThumb'
import { COMPARE_PATH, useCompare } from '../../context/CompareContext'
import { useCompareBarVisible } from '../../hooks/useCompareBarVisible'

const THUMB_SIZE = 44

/**
 * Khay so sánh nổi dưới màn hình, hiện ở mọi trang khi đã chọn ít nhất một sản
 * phẩm — chọn ở trang chủ rồi đi sang trang danh mục vẫn thấy mình đang chọn gì.
 *
 * Tự ẩn trên chính trang so sánh: ở đó cả bảng đã là danh sách đang so, khay chỉ
 * che mất hàng cuối.
 */
export default function CompareBar() {
  const navigate = useNavigate()
  const { items, removeFromCompare, clearCompare } = useCompare()
  const visible = useCompareBarVisible()

  if (!visible) return null

  // Một sản phẩm thì chưa có gì để so — nút chờ tới khi đủ cặp.
  const canCompare = items.length >= 2

  return (
    <Box
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        bgcolor: '#fff',
        borderTop: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 -4px 16px rgba(16,19,22,0.08)',
      }}
    >
      <Container sx={{ py: 1.5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', flex: 1 }}>
          {items.map((item) => (
            <Box key={item.slug} sx={{ position: 'relative', display: 'inline-flex' }}>
              <ProductThumb url={item.imageUrl} alt={item.name} size={THUMB_SIZE} />

              <IconButton
                size="small"
                onClick={() => removeFromCompare(item.slug)}
                aria-label={`Bỏ ${item.name} khỏi so sánh`}
                sx={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 18,
                  height: 18,
                  bgcolor: 'rgba(16,19,22,.75)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(16,19,22,.9)' },
                }}
              >
                <CloseRoundedIcon sx={{ fontSize: 12 }} />
              </IconButton>
            </Box>
          ))}

          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {canCompare ? `Đã chọn ${items.length} sản phẩm` : 'Chọn thêm ít nhất 1 sản phẩm nữa'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Button size="small" onClick={clearCompare}>
            Xoá tất cả
          </Button>
          <Button
            variant="contained"
            disabled={!canCompare}
            onClick={() => navigate(COMPARE_PATH)}
            sx={{ borderRadius: 999, px: 3 }}
          >
            So sánh ngay
          </Button>
        </Box>
      </Container>
    </Box>
  )
}
