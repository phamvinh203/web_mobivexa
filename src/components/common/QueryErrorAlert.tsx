import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

interface QueryErrorAlertProps {
  message: string
  onRetry?: () => void
}

/** Một kiểu báo lỗi tải dữ liệu cho cả app, thay vì mỗi trang tự dựng Alert. */
export default function QueryErrorAlert({ message, onRetry }: QueryErrorAlertProps) {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Thử lại
          </Button>
        )
      }
    >
      {message}
    </Alert>
  )
}
