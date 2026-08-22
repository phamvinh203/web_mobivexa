import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import type MuiSvgIcon from '@mui/material/SvgIcon'

type SvgIconComponent = typeof MuiSvgIcon

interface EmptyStateProps {
  icon: SvgIconComponent
  title: string
  description: string
  /** Bỏ trống cả hai khi không có hành động nào đáng gợi ý (ví voucher rỗng). */
  actionLabel?: string
  actionTo?: string
  compact?: boolean
}

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, compact }: EmptyStateProps) {
  return (
    <Box sx={{ py: compact ? 6 : 10, textAlign: 'center' }}>
      <Icon sx={{ fontSize: compact ? 56 : 72, color: 'text.disabled' }} />
      <Typography variant="h5" sx={{ fontWeight: 800, mt: 2 }}>
        {title}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1 }}>{description}</Typography>
      {actionLabel && actionTo && (
        <Button component={RouterLink} to={actionTo} variant="contained" size="large" sx={{ mt: 3, borderRadius: 999, px: 4 }}>
          {actionLabel}
        </Button>
      )}
    </Box>
  )
}
