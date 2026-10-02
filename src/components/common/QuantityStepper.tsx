import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'

interface QuantityStepperProps {
  value: number
  /** Tồn kho — chặn ngay ở nút thay vì để BE trả lỗi lúc thêm vào giỏ. */
  max: number
  onChange: (value: number) => void
  /** Khoá cả hai nút, vd lúc mutation đang chạy. */
  disabled?: boolean
}

/** Bộ chọn số lượng `− n +` dùng chung cho trang chi tiết sản phẩm và giỏ hàng. */
export default function QuantityStepper({ value, max, onChange, disabled }: QuantityStepperProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 999 }}>
      <IconButton size="small" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)} aria-label="Giảm số lượng">
        <RemoveRoundedIcon fontSize="small" />
      </IconButton>
      <Typography sx={{ width: 32, textAlign: 'center', fontWeight: 700 }}>{value}</Typography>
      <IconButton size="small" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label="Tăng số lượng">
        <AddRoundedIcon fontSize="small" />
      </IconButton>
    </Box>
  )
}
