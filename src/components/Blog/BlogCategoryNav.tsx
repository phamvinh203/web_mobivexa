import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import type { SxProps, Theme } from '@mui/material/styles'
import { useBlogCategories } from '../../hooks/useBlogCategories'

interface BlogCategoryNavProps {
  sx?: SxProps<Theme>
}

/**
 * Menu điều hướng danh mục blog (BR-blog-030/DEC-blog-29/QA-A-003).
 * `useBlogCategories` đã tự bỏ nhánh con "mồ côi" (cha `isActive=false`) khỏi
 * cây — component này chỉ render, không tự suy luận lại quy tắc ẩn/hiện.
 */
export default function BlogCategoryNav({ sx }: BlogCategoryNavProps) {
  const { menu, isPending } = useBlogCategories()

  if (isPending) {
    return (
      <Box sx={{ display: 'flex', gap: 1, ...sx }}>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} variant="rounded" width={90} height={32} />
        ))}
      </Box>
    )
  }

  if (menu.length === 0) return null

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, ...sx }}>
      {menu.map((node) => (
        <Box key={node.id} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Chip
            component={RouterLink}
            to={`/tin-tuc/danh-muc/${node.slug}`}
            label={node.name}
            clickable
            sx={{ fontWeight: 600 }}
          />
          {node.children.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, pl: 1 }}>
              {node.children.map((child) => (
                <Chip
                  key={child.id}
                  component={RouterLink}
                  to={`/tin-tuc/danh-muc/${child.slug}`}
                  label={child.name}
                  size="small"
                  variant="outlined"
                  clickable
                />
              ))}
            </Box>
          )}
        </Box>
      ))}
    </Box>
  )
}
