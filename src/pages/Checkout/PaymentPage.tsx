import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link as RouterLink } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Skeleton from '@mui/material/Skeleton'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import { getPaymentInfo, getPaymentStatus, paymentKeys } from '../../services/Payment/PaymentService'
import { orderKeys } from '../../services/Order/OrderService'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'

const POLL_INTERVAL_MS = 3000
/** Sau 15 phút thì ngừng gọi và mời bấm tay — tab bị bỏ quên không polling mãi. */
const POLL_TIMEOUT_MS = 15 * 60 * 1000

function CopyRow({ label, value }: { label: string; value: string }) {
  const copy = () => {
    void navigator.clipboard?.writeText(value)
    toast.info(`Đã sao chép ${label.toLowerCase()}`)
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 1 }}>
      <Typography sx={{ color: 'text.secondary', flexShrink: 0 }}>{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</Typography>
        <IconButton size="small" onClick={copy} aria-label={`Sao chép ${label}`}>
          <ContentCopyRoundedIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </Box>
  )
}

export default function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // Hết giờ theo state chứ không đọc Date.now() trong render (render phải thuần)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), POLL_TIMEOUT_MS)
    return () => clearTimeout(id)
  }, [])

  const infoQuery = useQuery({
    queryKey: paymentKeys.info(orderId ?? ''),
    queryFn: () => getPaymentInfo(orderId as string),
    enabled: Boolean(orderId),
    // 400 khi đơn là COD hoặc đã thanh toán — thử lại cũng vô ích
    retry: false,
  })

  /**
   * BE làm riêng endpoint status không rate limit để FE polling trong lúc chờ
   * khách chuyển khoản. Dừng ngay khi đã trả tiền.
   *
   * refetchIntervalInBackground: mặc định TanStack dừng polling khi tab ẩn —
   * mà ở đúng màn này người dùng SẼ chuyển sang app ngân hàng, tức tab ẩn gần
   * như suốt thời gian chờ. Cho chạy nền để quay lại là thấy kết quả sẵn.
   */
  const statusQuery = useQuery({
    queryKey: paymentKeys.status(orderId ?? ''),
    queryFn: () => getPaymentStatus(orderId as string),
    enabled: Boolean(orderId),
    // Không retry: lỗi mà vẫn quay vòng thì một đơn hỏng sẽ gọi ~25 request/phút
    // và không có cách nào dừng ngoài đóng tab.
    retry: false,
    refetchInterval: (query) => {
      if (query.state.data?.isPaid) return false
      if (query.state.status === 'error') return false
      if (timedOut) return false
      return POLL_INTERVAL_MS
    },
    refetchIntervalInBackground: true,
  })

  const isPaid = statusQuery.data?.isPaid ?? false
  const pollingStopped = !isPaid && (statusQuery.isError || timedOut)

  useEffect(() => {
    if (!isPaid) return
    toast.success('Đã nhận được thanh toán!')
    queryClient.invalidateQueries({ queryKey: orderKeys.all })
    navigate('/dat-hang-thanh-cong', { replace: true, state: { orderId } })
  }, [isPaid, navigate, orderId, queryClient])

  if (infoQuery.isPending) {
    return (
      <Container sx={{ py: 6, maxWidth: 520 }}>
        <Skeleton width="60%" height={44} sx={{ mx: 'auto', mb: 3 }} />
        <Skeleton variant="rounded" height={260} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={180} />
      </Container>
    )
  }

  if (infoQuery.isError || !infoQuery.data) {
    return (
      <Container sx={{ py: 6 }}>
        <QueryErrorAlert message="Không lấy được thông tin thanh toán. Đơn hàng có thể đã được thanh toán hoặc không dùng chuyển khoản." />
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
          <Button component={RouterLink} to="/tai-khoan/don-hang" variant="contained" sx={{ borderRadius: 999 }}>
            Xem đơn hàng của tôi
          </Button>
        </Box>
      </Container>
    )
  }

  const info = infoQuery.data

  return (
    <Container sx={{ py: 5, maxWidth: 560 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, textAlign: 'center' }}>
        Quét mã để thanh toán
      </Typography>
      <Typography sx={{ color: 'text.secondary', textAlign: 'center', mt: 1 }}>
        Mở app ngân hàng và quét mã VietQR bên dưới. Trang này tự cập nhật khi nhận được tiền.
      </Typography>

      <Box
        sx={{
          mt: 4,
          p: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          bgcolor: 'background.paper',
          textAlign: 'center',
        }}
      >
        <Box
          component="img"
          src={info.qrUrl}
          alt="Mã QR thanh toán"
          sx={{ width: '100%', maxWidth: 280, aspectRatio: '1 / 1', objectFit: 'contain', mx: 'auto', display: 'block' }}
        />

        <Typography variant="h5" sx={{ fontWeight: 800, color: 'error.main', mt: 2 }}>
          {formatVND(info.amount)}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ textAlign: 'left' }}>
          <CopyRow label="Ngân hàng" value={info.bankId} />
          <CopyRow label="Số tài khoản" value={info.accountNo} />
          <CopyRow label="Chủ tài khoản" value={info.accountName} />
          {/* Sai nội dung là webhook không khớp được đơn — nhấn mạnh cho người dùng */}
          <CopyRow label="Nội dung" value={info.content} />
        </Box>

        <Typography variant="caption" sx={{ color: 'warning.main', display: 'block', mt: 1, textAlign: 'left' }}>
          Giữ nguyên nội dung chuyển khoản, nếu sai hệ thống không tự đối chiếu được đơn.
        </Typography>
      </Box>

      {/* Ngừng polling (hết giờ hoặc lỗi) thì đổi sang nút bấm tay, đừng để
          vòng xoay chạy mãi trong khi không còn request nào được gửi */}
      {pollingStopped ? (
        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            Đã tạm dừng kiểm tra tự động.
          </Typography>
          <Button
            variant="outlined"
            onClick={() => {
              setTimedOut(false)
              statusQuery.refetch()
            }}
            sx={{ borderRadius: 999 }}
          >
            Kiểm tra lại
          </Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mt: 3, color: 'text.secondary' }}>
          <CircularProgress size={18} sx={{ color: BRAND.teal }} />
          <Typography variant="body2">Đang chờ thanh toán...</Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3, flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/tai-khoan/don-hang" variant="outlined" sx={{ borderRadius: 999, px: 3 }}>
          Để sau, xem đơn hàng
        </Button>
        <Button component={RouterLink} to="/san-pham" sx={{ borderRadius: 999, px: 3 }}>
          Tiếp tục mua sắm
        </Button>
      </Box>
    </Container>
  )
}
