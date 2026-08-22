import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** Một dòng "nhãn — giá trị" trong khối tóm tắt đơn hàng. */
export default function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1 }}>
      <Typography sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Box sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Box>
    </Box>
  )
}
