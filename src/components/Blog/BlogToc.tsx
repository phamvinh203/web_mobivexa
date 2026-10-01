import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import type { TocItem } from '../../services/Blog/blogHelpers'

interface BlogTocProps {
  items: TocItem[]
}

/**
 * Mục lục tự sinh từ H2/H3 (FR-blog-031). `href="#id"` là điều hướng gốc của
 * trình duyệt — không cần `scrollIntoView` thủ công. Ẩn hẳn khi bài không có
 * đủ heading để mục lục có ích (0-1 mục).
 */
export default function BlogToc({ items }: BlogTocProps) {
  if (items.length < 2) return null

  return (
    <Box sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper' }}>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>Mục lục</Typography>
      <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {items.map((item) => (
          <Link
            key={item.id}
            href={`#${item.id}`}
            underline="hover"
            color="inherit"
            sx={{ pl: item.level === 3 ? 2 : 0, fontSize: item.level === 3 ? 14 : 15 }}
          >
            {item.text}
          </Link>
        ))}
      </Box>
    </Box>
  )
}
