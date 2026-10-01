import { Link as RouterLink } from 'react-router-dom'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'

export interface PageBreadcrumbItem {
  label: string
  /** Bỏ trống → hiện dạng chữ, không link (trang hiện tại, hoặc category `isActive=false` — QA-A-004). */
  to?: string
}

interface PageBreadcrumbProps {
  items: PageBreadcrumbItem[]
}

/** Breadcrumb dùng chung: mục có `to` là link, mục không có là chữ thường (thường là mục cuối). */
export default function PageBreadcrumb({ items }: PageBreadcrumbProps) {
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
