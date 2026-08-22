import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CouponList from './CouponList'

interface CouponPickerDialogProps {
  open: boolean
  onClose: () => void
  /** Mã đang áp dụng — để đánh dấu trong danh sách. */
  appliedCode: string | null
  /** Khoá các nút trong lúc đang thử một mã, tránh bấm dồn vào endpoint 20 lượt/phút. */
  disabled?: boolean
  onPick: (code: string) => void
}

/**
 * Danh sách mã đang chạy để khách chọn thay vì phải gõ đúng từng ký tự.
 *
 * Dialog không có `keepMounted` nên MUI tự tháo phần thân khi đóng — CouponList
 * chỉ gọi API lúc dialog thực sự mở, không cần cờ `enabled` nào thêm.
 */
export default function CouponPickerDialog({
  open,
  onClose,
  appliedCode,
  disabled,
  onPick,
}: CouponPickerDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800, pr: 6 }}>
        Chọn mã giảm giá
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }} aria-label="Đóng">
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <CouponList
          highlightedCode={appliedCode}
          renderAction={(coupon) => {
            const isApplied = coupon.code === appliedCode
            return (
              <Button
                size="small"
                variant={isApplied ? 'outlined' : 'contained'}
                disabled={coupon.used || disabled}
                onClick={() => onPick(coupon.code)}
                sx={{ borderRadius: 999 }}
              >
                {isApplied ? 'Đang dùng' : 'Áp dụng'}
              </Button>
            )
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
