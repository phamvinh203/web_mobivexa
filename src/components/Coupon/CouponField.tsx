import { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import CouponPickerDialog from './CouponPickerDialog'

interface CouponFieldProps {
  /** Mã đã được BE xác nhận. null nghĩa là chưa có mã nào đang áp. */
  appliedCode: string | null
  /** Lý do mã không dùng được — hiện ngay dưới ô nhập. */
  error: string | null
  isChecking: boolean
  onApply: (code: string) => void
  onClear: () => void
}

/**
 * Ô nhập mã giảm giá trên trang thanh toán.
 *
 * Không tự gọi API và không giữ kết quả: mã đang thử là state của trang, còn số
 * tiền giảm do BE trả (useCouponPreview). Component này chỉ lo phần gõ và hiển
 * thị — nhờ đó lỗi luôn hiện ở ô nhập đang mounted, không rơi ra sau dialog.
 */
export default function CouponField({ appliedCode, error, isChecking, onApply, onClear }: CouponFieldProps) {
  const [code, setCode] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)

  const apply = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    // Đóng dialog TRƯỚC khi thử: mã hỏng thì lý do hiện ở ô nhập bên dưới, chứ
    // không nằm khuất sau lớp phủ của dialog.
    setPickerOpen(false)
    onApply(trimmed)
  }

  const clear = () => {
    setCode('')
    onClear()
  }

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>Mã giảm giá</Typography>
        <Button size="small" startIcon={<LocalOfferRoundedIcon />} onClick={() => setPickerOpen(true)}>
          Chọn mã
        </Button>
      </Box>

      {appliedCode ? (
        <Chip label={appliedCode} color="success" variant="outlined" onDelete={clear} sx={{ fontWeight: 700 }} />
      ) : (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Nhập mã"
            value={code}
            // BE chuẩn hoá về chữ hoa; hiện luôn dạng đó để khách thấy đúng thứ được gửi đi
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            onKeyDown={(event) => {
              if (event.key === 'Enter') apply(code)
            }}
            error={error !== null}
            helperText={error ?? ' '}
          />
          <Button
            variant="outlined"
            disabled={!code.trim() || isChecking}
            onClick={() => apply(code)}
            sx={{ borderRadius: 2, flexShrink: 0, height: 40 }}
          >
            Áp dụng
          </Button>
        </Box>
      )}

      <CouponPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        appliedCode={appliedCode}
        disabled={isChecking}
        onPick={apply}
      />
    </Box>
  )
}
