import { useCallback, useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { alpha } from '@mui/material/styles'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded'
import ForumRoundedIcon from '@mui/icons-material/ForumRounded'
import ChatComposer from './ChatComposer'
import MessageBubble from './MessageBubble'
import ChatTypingIndicator from './ChatTypingIndicator'
import QuickReplies from './QuickReplies'
import { BRAND } from '../../config/brand'
import type { ChatEntry } from '../../hooks/useChat'

interface ChatPanelProps {
  entries: ChatEntry[]
  isSending: boolean
  /** Số giây còn lại của hình phạt 429; 0 là bình thường. */
  rateLimitSeconds: number
  /** Lỗi phiên — hiện banner thay vì cho gửi vào phiên đã chết. */
  isSessionEnded: boolean
  onSend: (message: string) => void
  onRetry: () => void
  onClose: () => void
  onNewConversation: () => void
}

/**
 * Thông tin liên hệ nhân viên. CHƯA có số thật — giữ placeholder ghi chú rõ để
 * chủ dự án chỉ việc thay chuỗi, không phải mò lại component.
 */
const STAFF_HOTLINE = '1900 xxxx (số sẽ được cập nhật)'
const STAFF_ZALO = 'Zalo OA "Mobivexa" (đang chờ kích hoạt)'

export default function ChatPanel({
  entries,
  isSending,
  rateLimitSeconds,
  isSessionEnded,
  onSend,
  onRetry,
  onClose,
  onNewConversation,
}: ChatPanelProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const threadRef = useRef<HTMLDivElement>(null)
  const [staffDialogOpen, setStaffDialogOpen] = useState(false)

  // Bám đáy sau mỗi delta/bong bóng mới — khung cao 560px thì vài lượt là câu
  // trả lời mới nằm ngoài tầm nhìn. isSending đổi nhanh khi stream, đủ để kéo.
  useEffect(() => {
    const thread = threadRef.current
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [entries, isSending, rateLimitSeconds])

  /** Trên mobile khung chat phủ kín màn hình, mở sản phẩm mà không đóng thì khách không thấy gì. */
  const handleOpenProduct = useCallback(() => {
    if (isMobile) onClose()
  }, [isMobile, onClose])

  const isEmpty = entries.length === 0 && !isSending
  // Delta đổ về rồi thì bubble đang stream tự hiện; chỉ hiện 3 chấm khi bot
  // "cầm câu" chưa ra chữ (giai đoạn gọi model/tools).
  const isWaitingFirstChunk = isSending && !entries.some((entry) => entry.isStreaming && (entry.content !== '' || (entry.products?.length ?? 0) > 0))

  const composerDisabled = isSending || rateLimitSeconds > 0 || isSessionEnded
  const composerNotice = isSessionEnded
    ? 'Phiên chat đã kết thúc. Bấm "Bắt đầu chat mới" để tiếp tục.'
    : rateLimitSeconds > 0
      ? `Bạn nhắn quá nhanh — chờ ${rateLimitSeconds}s nữa nhé.`
      : undefined

  return (
    <Paper
      elevation={0}
      role="dialog"
      aria-label="Mobivexa Assistant"
      sx={{
        width: { xs: '100%', sm: 380 },
        height: { xs: '100%', sm: 560 },
        maxHeight: { xs: '100%', sm: 'calc(100dvh - 120px)' },
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: { xs: 0, sm: 3 },
        border: { xs: 'none', sm: '1px solid' },
        borderColor: 'divider',
        boxShadow: { xs: 'none', sm: '0 18px 48px rgba(16,19,22,.22)' },
      }}
    >
      {/* Header nền ink + glow teal — cùng chất liệu hero/banner của web, thay
          gradient teal→blue cũ để widget không tự thành "app khác màu". */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          py: 1.5,
          color: '#fff',
          bgcolor: BRAND.ink,
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(60% 130% at 85% 0%, ${alpha(BRAND.teal, 0.3)} 0%, transparent 70%)`,
          }}
        />

        <Box
          sx={{
            position: 'relative',
            width: 36,
            height: 36,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: BRAND.teal,
            color: BRAND.ink,
          }}
        >
          <SupportAgentRoundedIcon />
        </Box>

        <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>Mobivexa Assistant</Typography>
          <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, opacity: 0.85 }}>
            <Box
              component="span"
              aria-hidden
              sx={{
                width: 7,
                height: 7,
                flexShrink: 0,
                borderRadius: '50%',
                bgcolor: BRAND.teal,
                boxShadow: `0 0 6px ${alpha(BRAND.teal, 0.9)}`,
              }}
            />
            Trợ lý mua sắm — tư vấn sản phẩm, giá và ưu đãi
          </Typography>
        </Box>

        {entries.length > 0 && (
          <Tooltip title="Bắt đầu cuộc trò chuyện mới">
            <IconButton
              size="small"
              onClick={onNewConversation}
              aria-label="Bắt đầu cuộc trò chuyện mới"
              sx={{ position: 'relative', color: '#fff' }}
            >
              <RestartAltRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        <IconButton size="small" onClick={onClose} aria-label="Đóng khung chat" sx={{ position: 'relative', color: '#fff' }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        ref={threadRef}
        // aria-live để trình đọc màn hình đọc câu trả lời mới mà không cần khách
        // tự đi tìm; "polite" nên nó chờ đọc xong thứ đang đọc dở.
        role="log"
        aria-live="polite"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          px: 1.75,
          py: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          bgcolor: BRAND.paper,
        }}
      >
        {isSessionEnded && (
          <Alert
            severity="warning"
            action={
              <Button color="inherit" size="small" onClick={onNewConversation}>
                Bắt đầu chat mới
              </Button>
            }
            sx={{ borderRadius: 2 }}
          >
            Phiên chat kết thúc.
          </Alert>
        )}

        {isEmpty && (
          <>
            <MessageBubble
              entry={{
                id: 'greeting',
                role: 'MODEL',
                content:
                  'Xin chào! Mình là **Mobivexa Assistant**. Bạn đang tìm máy nào hay cần tư vấn theo ngân sách? Chọn nhanh một chủ đề bên dưới nhé!',
              }}
              onRetry={onRetry}
              onOpenProduct={handleOpenProduct}
            />

            <QuickReplies onPick={onSend} />
          </>
        )}

        {entries.map((entry) => (
          <MessageBubble key={entry.id} entry={entry} onRetry={onRetry} onOpenProduct={handleOpenProduct} />
        ))}

        {isWaitingFirstChunk && <ChatTypingIndicator />}
      </Box>

      <Box sx={{ px: 1.25, pt: 0.75, bgcolor: '#fff' }}>
        <Button
          size="small"
          fullWidth
          color="inherit"
          startIcon={<SupportAgentRoundedIcon sx={{ fontSize: 16 }} />}
          onClick={() => setStaffDialogOpen(true)}
          sx={{ justifyContent: 'flex-start', fontSize: 12, color: 'text.secondary', py: 0.5, minHeight: 0 }}
        >
          Cần người hỗ trợ trực tiếp? Kết nối nhân viên
        </Button>
      </Box>

      <ChatComposer
        isSending={isSending}
        disabled={composerDisabled}
        notice={composerNotice}
        onSend={onSend}
        autoFocus={!isMobile}
      />

      <Dialog open={staffDialogOpen} onClose={() => setStaffDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Kết nối nhân viên</DialogTitle>
        <DialogContent dividers>
          <DialogContentText component="div" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                aria-hidden
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  bgcolor: alpha(BRAND.teal, 0.1),
                  color: BRAND.teal,
                }}
              >
                <LocalPhoneRoundedIcon />
              </Box>
              <Box>
                <Typography variant="subtitle2" component="div">
                  Hotline
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {STAFF_HOTLINE}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                aria-hidden
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  bgcolor: alpha(BRAND.teal, 0.1),
                  color: BRAND.teal,
                }}
              >
                <ForumRoundedIcon />
              </Box>
              <Box>
                <Typography variant="subtitle2" component="div">
                  Zalo
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {STAFF_ZALO}
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.disabled' }}>
              Giờ làm việc: 8:00 – 21:00 hằng ngày. Số liên hệ thật sẽ được cập nhật khi có thông tin chính thức.
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStaffDialogOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}
