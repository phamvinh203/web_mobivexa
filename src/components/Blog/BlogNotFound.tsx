import { Link as RouterLink } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import BlogHead from './BlogHead'

interface BlogNotFoundProps {
  /** Loại đối tượng không tồn tại, viết thường — vd "danh mục", "tag". */
  noun: string
}

/** Màn 404 cho trang danh mục/tag blog. */
export default function BlogNotFound({ noun }: BlogNotFoundProps) {
  const capitalizedNoun = noun.charAt(0).toUpperCase() + noun.slice(1)

  return (
    <>
      {/* RVW-021: trang lỗi không có nội dung thật, tắt hẳn canonical thay vì tự trỏ về chính nó. */}
      <BlogHead title={`Không tìm thấy ${noun} | Mobivexa`} robots="noindex,nofollow" canonical={null} />
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
          Không tìm thấy {noun}
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 3 }}>
          {capitalizedNoun} có thể đã bị gỡ hoặc đường dẫn không đúng.
        </Typography>
        <Button component={RouterLink} to="/tin-tuc" variant="contained" sx={{ borderRadius: 999, px: 4 }}>
          Quay lại Tin tức
        </Button>
      </Container>
    </>
  )
}
