import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import ChatComposer from './ChatComposer'
import ChatMessage from './ChatMessage'
import ChatTypingIndicator from './ChatTypingIndicator'
import { BRAND } from '../../config/brand'
import type { ChatEntry } from '../../hooks/useChat'

/**
 * Câu hỏi mồi cho khung trống. Bám sát 4 công cụ bot có thật
 * (be_mobivexa/src/services/chatbot_tools.ts: searchProducts, getProductDetail,
 * listCategories, listBrands) — gợi ý thứ bot không tra được chỉ dạy khách cách
 * nhận một câu từ chối.
 */
const SUGGESTIONS = [
  'Cửa hàng đang bán những hãng nào?',
  'Gợi ý điện thoại dưới 10 triệu',
  'Tư vấn máy chụp ảnh đẹp tầm 15-20 triệu',
  'Samsung có mẫu nào đáng mua không?',
]

interface ChatPanelProps {
  entries: ChatEntry[]
  isRestoring: boolean
  isSending: boolean
  onSend: (message: string) => void
  onRetry: () => void
  onClose: () => void
  onNewConversation: () => void
}

export default function ChatPanel({
  entries,
  isRestoring,
  isSending,
  onSend,
  onRetry,
  onClose,
  onNewConversation,
}: ChatPanelProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const threadRef = useRef<HTMLDivElement>(null)

  // Bám đáy sau mỗi tin mới và khi ba chấm hiện ra — khung cao 560px thì chỉ vài
  // lượt là câu trả lời mới nằm ngoài tầm nhìn.
  useEffect(() => {
    const thread = threadRef.current
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [entries, isSending])

  /** Trên mobile khung chat phủ gần kín màn hình, mở sản phẩm mà không đóng thì khách không thấy gì. */
  const handleOpenProduct = () => {
    if (isMobile) onClose()
  }

  const isEmpty = entries.length === 0 && !isRestoring

  return (
    <Paper
      elevation={0}
      role="dialog"
      aria-label="Trợ lý tư vấn Mobivexa"
      sx={{
        width: { xs: 'calc(100vw - 24px)', sm: 380 },
        height: { xs: 'calc(100dvh - 148px)', sm: 560 },
        maxHeight: 'calc(100dvh - 120px)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 18px 48px rgba(16,19,22,.22)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          py: 1.5,
          color: '#fff',
          background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.blue})`,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255,255,255,.18)',
          }}
        >
          <SupportAgentRoundedIcon />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>Trợ lý Mobivexa</Typography>
          <Typography variant="caption" sx={{ opacity: 0.85 }}>
            Tư vấn sản phẩm, giá và tồn kho
          </Typography>
        </Box>

        {entries.length > 0 && (
          <Tooltip title="Bắt đầu cuộc trò chuyện mới">
            <IconButton size="small" onClick={onNewConversation} aria-label="Bắt đầu cuộc trò chuyện mới" sx={{ color: '#fff' }}>
              <RestartAltRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        <IconButton size="small" onClick={onClose} aria-label="Đóng khung chat" sx={{ color: '#fff' }}>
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
        {isRestoring && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={22} />
          </Box>
        )}

        {isEmpty && (
          <>
            <ChatMessage
              entry={{
                id: 'greeting',
                role: 'MODEL',
                content:
                  'Xin chào! Mình là trợ lý của Mobivexa. Bạn đang tìm máy nào, tầm giá bao nhiêu để mình gợi ý nhé?',
              }}
              onRetry={onRetry}
              onOpenProduct={handleOpenProduct}
            />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pl: 4.5 }}>
              {SUGGESTIONS.map((suggestion) => (
                <Chip
                  key={suggestion}
                  label={suggestion}
                  variant="outlined"
                  size="small"
                  onClick={() => onSend(suggestion)}
                  sx={{
                    bgcolor: '#fff',
                    height: 'auto',
                    py: 0.5,
                    '& .MuiChip-label': { whiteSpace: 'normal', fontSize: 12.5 },
                    '&:hover': { borderColor: BRAND.teal, color: BRAND.teal },
                  }}
                />
              ))}
            </Box>
          </>
        )}

        {entries.map((entry) => (
          <ChatMessage key={entry.id} entry={entry} onRetry={onRetry} onOpenProduct={handleOpenProduct} />
        ))}

        {isSending && <ChatTypingIndicator />}
      </Box>

      <ChatComposer isSending={isSending} onSend={onSend} autoFocus={!isMobile} />
    </Paper>
  )
}
