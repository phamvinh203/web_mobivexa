import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { Brand } from '../../services/Brand/BrandTypes'
import { cloudinaryThumb } from '../../services/Product/productHelpers'

interface BrandLogoProps {
  brand: Brand
  /** Chiều cao tối đa của logo, px. Ảnh giữ nguyên tỉ lệ. */
  height: number
}

/**
 * Logo thương hiệu. logoUrl là nullable trong schema nên phải có đường lùi —
 * không thì brand admin chưa kịp tải logo sẽ thành ô trống không bấm được.
 */
export default function BrandLogo({ brand, height }: BrandLogoProps) {
  if (!brand.logoUrl) {
    return (
      <Typography
        component="span"
        sx={{ fontWeight: 800, fontSize: height * 0.42, lineHeight: 1.2, textAlign: 'center' }}
      >
        {brand.name}
      </Typography>
    )
  }

  return (
    <Box
      component="img"
      src={cloudinaryThumb(brand.logoUrl, height * 4)}
      alt={brand.name}
      loading="lazy"
      sx={{ maxWidth: '100%', maxHeight: height, objectFit: 'contain', display: 'block' }}
    />
  )
}
