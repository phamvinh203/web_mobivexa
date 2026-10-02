import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'

interface SectionHeadingProps {
  title: string
  /** Chữ nhỏ màu xanh phía trên tiêu đề. */
  eyebrow?: string
  subtitle?: string
  /** Bỏ trống thì không có link "Xem tất cả". */
  viewAllTo?: string
  /** Khối nền tối (Tầm giá) cần chữ sáng. */
  dark?: boolean
}

/** Tiêu đề chung cho mọi khối trang chủ — một kiểu, một chỗ sửa. */
export default function SectionHeading({ title, eyebrow, subtitle, viewAllTo, dark = false }: SectionHeadingProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
      <Box>
        {eyebrow && (
          <Typography
            variant="overline"
            sx={{ display: 'block', color: 'primary.main', fontWeight: 800, letterSpacing: 1.5, lineHeight: 1.6 }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, color: dark ? '#fff' : 'text.primary' }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: dark ? 'grey.400' : 'text.secondary', mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {viewAllTo && (
        <Link
          component={RouterLink}
          to={viewAllTo}
          underline="hover"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 700, whiteSpace: 'nowrap' }}
        >
          Xem tất cả <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
        </Link>
      )}
    </Box>
  )
}
