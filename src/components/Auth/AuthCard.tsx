import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Logo from '../common/Logo'
import { BRAND } from '../../config/brand'

interface AuthCardProps {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <Box
      sx={{
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: BRAND.paper,
        p: 2,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 420,
          bgcolor: '#fff',
          borderRadius: 4,
          boxShadow: '0 8px 32px rgba(16,19,22,0.08)',
          p: { xs: 3, sm: 5 },
        }}
      >
        <Box component={RouterLink} to="/" sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Logo height={36} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 800, textAlign: 'center' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ color: 'text.secondary', textAlign: 'center', mt: 0.75 }}>{subtitle}</Typography>
        )}

        <Box sx={{ mt: 3 }}>{children}</Box>

        {footer && (
          <Typography sx={{ textAlign: 'center', mt: 3, color: 'text.secondary' }} variant="body2">
            {footer}
          </Typography>
        )}
      </Box>
    </Box>
  )
}
