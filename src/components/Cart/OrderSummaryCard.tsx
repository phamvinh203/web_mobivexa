import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

interface OrderSummaryCardProps {
  subtotal: number
  shippingFee: number
  total: number
  buttonLabel: string
  onButtonClick: () => void
  buttonDisabled?: boolean
  children?: ReactNode
}

export default function OrderSummaryCard({
  subtotal,
  shippingFee,
  total,
  buttonLabel,
  onButtonClick,
  buttonDisabled,
  children,
}: OrderSummaryCardProps) {
  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 3, bgcolor: BRAND.paper }}>
      <Typography sx={{ fontWeight: 800, mb: 2 }}>Tóm tắt đơn hàng</Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ color: 'text.secondary' }}>Tạm tính</Typography>
        <Typography sx={{ fontWeight: 600 }}>{formatVND(subtotal)}</Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ color: 'text.secondary' }}>Phí vận chuyển</Typography>
        <Typography sx={{ fontWeight: 600 }}>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</Typography>
      </Box>

      {children}

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2.5 }}>
        <Typography sx={{ fontWeight: 700 }}>Tổng cộng</Typography>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'error.main' }}>
          {formatVND(total)}
        </Typography>
      </Box>

      <Button
        fullWidth
        size="large"
        variant="contained"
        disabled={buttonDisabled}
        onClick={onButtonClick}
        sx={{ borderRadius: 999 }}
      >
        {buttonLabel}
      </Button>
    </Box>
  )
}
