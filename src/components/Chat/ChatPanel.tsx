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
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { alpha } from '@mui/material/styles'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import ChatComposer from './ChatComposer'
import MessageBubble from './MessageBubble'
import ChatTypingIndicator from './ChatTypingIndicator'
import QuickReplies from './QuickReplies'
import { BRAND } from '../../config/brand'
import type { ChatEntry } from '../../hooks/useChat'
import type { SupportChatController } from '../../hooks/useSupportChat'
import { useAuth } from '../../context/AuthContext'
import type { SupportMessageDto } from '../../services/support.api'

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
  /** Live chat "Kết nối nhân viên" — state nằm ở ChatWidget nên sống qua đóng/mở khung. */
  staffOpen: boolean
  onStaffOpenChange: (open: boolean) => void
  support: SupportChatController
}

/**
 * Hotline dự phòng khi ngoài giờ hỗ trợ. CHƯA có số thật — giữ placeholder ghi
 * chú rõ để chủ dự án chỉ việc thay chuỗi, không phải mò lại component.
 */
const STAFF_HOTLINE = '1900 xxxx (số sẽ được cập nhật)'

export default function ChatPanel({
  entries,
  isSending,
  rateLimitSeconds,
  isSessionEnded,
  onSend,
  onRetry,
  onClose,
  onNewConversation,
  staffOpen,
  onStaffOpenChange,
  support,
}: ChatPanelProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const threadRef = useRef<HTMLDivElement>(null)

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
          onClick={() => onStaffOpenChange(true)}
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

      <Dialog open={staffOpen} onClose={() => onStaffOpenChange(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SupportAgentRoundedIcon sx={{ color: BRAND.teal, fontSize: 22 }} />
          Kết nối nhân viên
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <StaffLiveChat support={support} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => onStaffOpenChange(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}

/**
 * Live chat "Kết nối nhân viên" thật: chưa có phiên → form tạo ticket vào queue;
 * đã có phiên → khung trò chuyện poll 5s (hook ở ChatWidget giữ state qua đóng/mở).
 * Tách thành component con để state TextField không re-render khung chatbot chính.
 */
function StaffLiveChat({ support }: { support: SupportChatController }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)
  const ticket = support.ticket

  // Bám đáy khi tin mới về (poll 5s) hoặc khách gõ gửi.
  useEffect(() => {
    const thread = threadRef.current
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [ticket?.messages.length])

  const submitCreate = async () => {
    const ok = await support.create(user?.fullName ?? name, text)
    if (ok) setText('')
  }

  const submitSend = async () => {
    const ok = await support.send(text)
    if (ok) setText('')
  }

  // ─── Đang khôi phục phiên từ lần trước (bootstrap chưa về) — không cho tạo mới
  // trong lúc này để tránh tạo trùng ăn 409 ───
  if (support.isRestoring) {
    return (
      <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <CircularProgress size={28} sx={{ color: BRAND.teal }} />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Đang khôi phục phiên hỗ trợ của bạn…
        </Typography>
      </Box>
    )
  }

  // ─── Chưa có phiên: form tạo yêu cầu ───
  if (!ticket) {
    return (
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <DialogContentText variant="body2">
          Mô tả nhanh nhu cầu của bạn — yêu cầu vào ngay hàng đợi của nhân viên, câu trả lời hiện tại chỗ khi staff tiếp nhận.
        </DialogContentText>
        {!user && (
          <TextField
            label="Tên của bạn"
            size="small"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 60 } }}
          />
        )}
        <TextField
          label="Bạn cần hỗ trợ gì?"
          size="small"
          fullWidth
          multiline
          minRows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
        />
        {support.error && <Alert severity="error" sx={{ borderRadius: 2 }}>{support.error}</Alert>}
        <Button
          variant="contained"
          onClick={submitCreate}
          disabled={support.isCreating || text.trim() === '' || (!user && name.trim() === '')}
          startIcon={support.isCreating ? <CircularProgress size={16} color="inherit" /> : <SendRoundedIcon />}
          sx={{ bgcolor: BRAND.teal, '&:hover': { bgcolor: BRAND.tealHover }, alignSelf: 'flex-end' }}
        >
          Gửi yêu cầu
        </Button>
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          Giờ hỗ trợ: 8:00 – 21:00 hằng ngày. Ngoài giờ, hotline {STAFF_HOTLINE} vẫn nhận yêu cầu.
        </Typography>
      </Box>
    )
  }

  // ─── Đã có phiên: status + hội thoại + composer ───
  const isClosed = ticket.status === 'CLOSED'
  const isWaiting = ticket.status === 'OPEN'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 420 }}>
      {/* Trạng thái phiên — staff nhận/sau nhận/đóng đều hiện rõ cho khách */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(BRAND.teal, isClosed ? 0.04 : 0.08),
        }}
      >
        {isWaiting && <CircularProgress size={14} sx={{ color: BRAND.teal }} />}
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          {isWaiting && 'Đang tìm nhân viên hỗ trợ — yêu cầu của bạn đã vào hàng đợi'}
          {ticket.status === 'IN_PROGRESS' && `Nhân viên ${ticket.claimedByName ?? 'Mobivexa'} đang hỗ trợ bạn`}
          {isClosed && 'Phiên hỗ trợ đã kết thúc'}
        </Typography>
      </Box>

      <Box
        ref={threadRef}
        role="log"
        aria-live="polite"
        sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 1.5, py: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}
      >
        {ticket.messages.map((message) => (
          <SupportBubble key={message.id} message={message} />
        ))}
        {isWaiting && (
          <ChatTypingIndicator />
        )}
      </Box>

      {support.error && (
        <Alert severity="error" sx={{ mx: 1.5, my: 0.5, borderRadius: 2 }}>
          {support.error}
        </Alert>
      )}

      <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
        {isClosed ? (
          <Button fullWidth onClick={support.startNew}>
            Bắt đầu yêu cầu hỗ trợ mới
          </Button>
        ) : (
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
            <TextField
              placeholder="Nhắn tin cho nhân viên…"
              size="small"
              fullWidth
              multiline
              maxRows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  // Bộ gõ tiếng Việt: Enter chốt từ đang composition là cắt mất chữ cuối
                  // — cùng guard với ChatComposer của khung chatbot.
                  if (e.nativeEvent.isComposing) return
                  e.preventDefault()
                  if (text.trim() !== '' && !support.isSending) submitSend()
                }
              }}
              slotProps={{ htmlInput: { maxLength: 2000 } }}
            />
            <IconButton
              aria-label="Gửi tin nhắn"
              onClick={submitSend}
              disabled={support.isSending || text.trim() === ''}
              sx={{ bgcolor: BRAND.teal, color: BRAND.ink, '&:hover': { bgcolor: BRAND.tealHover }, '&.Mui-disabled': { bgcolor: 'grey.200' } }}
            >
              <SendRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Box>
    </Box>
  )
}

/** Bong bóng hội thoại support: khách phải, staff trái kèm tên, system giữa. */
function SupportBubble({ message }: { message: SupportMessageDto }) {
  if (message.sender === 'SYSTEM') {
    return (
      <Typography align="center" variant="caption" sx={{ color: 'text.disabled', px: 2 }}>
        {message.content}
      </Typography>
    )
  }

  const isCustomer = message.sender === 'CUSTOMER'
  return (
    <Box sx={{ display: 'flex', justifyContent: isCustomer ? 'flex-end' : 'flex-start' }}>
      <Box
        sx={{
          maxWidth: '85%',
          px: 1.25,
          py: 0.75,
          borderRadius: 2,
          borderBottomRightRadius: isCustomer ? 0.5 : 2,
          borderBottomLeftRadius: isCustomer ? 2 : 0.5,
          bgcolor: isCustomer ? alpha(BRAND.teal, 0.14) : 'grey.100',
        }}
      >
        {!isCustomer && (
          <Typography variant="caption" sx={{ display: 'block', color: BRAND.teal, fontWeight: 700 }}>
            {message.senderName}
          </Typography>
        )}
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {message.content}
        </Typography>
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', color: 'text.disabled' }}>
          {new Date(message.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
        </Typography>
      </Box>
    </Box>
  )
}
