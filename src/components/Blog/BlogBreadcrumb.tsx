import { Link as RouterLink } from 'react-router-dom'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'

export interface BlogBreadcrumbItem {
  label: string
  /** Bỏ trống → hiện dạng chữ, không link (trang hiện tại, hoặc category `isActive=false` — QA-A-004). */
  to?: string
}

interface BlogBreadcrumbProps {
  items: BlogBreadcrumbItem[]
}

/** FR-blog-035: `Trang chủ > Tin tức > [cha] > [danh mục] > [tiêu đề]`. */
export default function BlogBreadcrumb({ items }: BlogBreadcrumbProps) {
  return (
    <Breadcrumbs sx={{ mb: 2, flexWrap: 'wrap' }}>
      {items.map((item, index) =>
        item.to ? (
          <Link key={index} component={RouterLink} to={item.to} underline="hover" color="inherit">
            {item.label}
          </Link>
        ) : (
          <Typography key={index} color="text.primary">
            {item.label}
          </Typography>
        ),
      )}
    </Breadcrumbs>
  )
}
