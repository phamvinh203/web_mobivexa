import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import type { Banner } from '../../services/Banner/BannerTypes'
import { classifyBannerHref } from '../../services/Banner/bannerHelpers'
import { cloudinaryThumb } from '../../services/Product/productHelpers'

interface BannerImageProps {
  banner: Banner
  /** Tỉ lệ khung để ảnh chưa tải xong không làm nhảy layout. */
  aspectRatio: string
  /** Bề rộng ô ở màn hình lớn nhất, px — gốc để sinh bộ srcSet. */
  width: number
}

/** Ảnh banner. Ảnh do admin tải lên nên chỉ có alt làm mô tả. */
export default function BannerImage({ banner, aspectRatio, width }: BannerImageProps) {
  const link = classifyBannerHref(banner.href)

  const frameSx = {
    display: 'block',
    borderRadius: 4,
    overflow: 'hidden',
    aspectRatio,
    bgcolor: 'divider',
  } as const

  // Ảnh gốc admin tải lên thường vài nghìn pixel. Trước đây xin cứng 2× bề rộng
  // ô lớn nhất, nghĩa là điện thoại 390px cũng tải bản 2400px — nay để trình
  // duyệt tự chọn theo srcSet.
  const image = (
    <Box
      component="img"
      src={cloudinaryThumb(banner.imageUrl, width)}
      srcSet={[width / 2, width, width * 2]
        .map((w) => `${cloudinaryThumb(banner.imageUrl, Math.round(w))} ${Math.round(w)}w`)
        .join(', ')}
      sizes={`(max-width: 600px) 100vw, ${width}px`}
      alt={banner.alt}
      loading="lazy"
      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
    />
  )

  // Link ngoài phải là <a>, không phải RouterLink — router sẽ nuốt nó thành
  // đường dẫn nội bộ và ra 404
  if (link.kind === 'external') {
    return (
      <Box component="a" href={link.href} target="_blank" rel="noreferrer" sx={frameSx}>
        {image}
      </Box>
    )
  }

  if (link.kind === 'internal') {
    return (
      <Box component={RouterLink} to={link.href} sx={frameSx}>
        {image}
      </Box>
    )
  }

  // Admin nhập link không dùng được — vẫn hiện ảnh nhưng không bấm được
  return <Box sx={frameSx}>{image}</Box>
}
