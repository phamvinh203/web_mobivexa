import Box from '@mui/material/Box'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import { cloudinaryThumb } from '../../services/Product/productHelpers'
import { BRAND } from '../../config/brand'

interface ProductThumbProps {
  url?: string | null
  alt: string
  /** Cạnh ô vuông, px. Ảnh xin Cloudinary ở 2x cho màn retina. */
  size?: number
}

/**
 * Ô ảnh vuông có ảnh dự phòng — dùng ở giỏ hàng, thanh toán và đánh giá.
 * Gom lại vì trước đó mỗi chỗ tự dựng một bản với hệ số retina khác nhau
 * (168/84, 112/56, 96...), nên không ai biết bản nào mới đúng.
 */
export default function ProductThumb({ url, alt, size = 64 }: ProductThumbProps) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: 2,
        bgcolor: BRAND.paper,
        flexShrink: 0,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {url ? (
        <Box
          component="img"
          src={cloudinaryThumb(url, size * 2)}
          alt={alt}
          loading="lazy"
          sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      ) : (
        <ImageNotSupportedOutlinedIcon sx={{ fontSize: size * 0.4, color: 'text.disabled' }} />
      )}
    </Box>
  )
}
