import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import ChatProductList from './ChatProductList'
import { BRAND } from '../../config/brand'
import type { ChatEntry } from '../../hooks/useChat'

/** Ảnh đại diện của bot, dùng chung với khối "đang soạn". */
export function BotAvatar() {
  return (
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.blue})`,
      }}
    >
      <SupportAgentRoundedIcon sx={{ fontSize: 17 }} />
    </Box>
  )
}

interface ChatMessageProps {
  entry: ChatEntry
  onRetry: () => void
  onOpenProduct: () => void
}

/**
 * Một bong bóng hội thoại. Tin của khách nằm bên phải nền teal, tin của bot nằm
 * bên trái nền trắng kèm avatar — bố cục quen thuộc nên không cần nhãn "Bạn" /
 * "Trợ lý" chiếm chỗ trong khung rộng 380px.
 */
export default function ChatMessage({ entry, onRetry, onOpenProduct }: ChatMessageProps) {
  const isUser = entry.role === 'USER'

  if (isUser) {
    return (
      <Box
        sx={{
          alignSelf: 'flex-end',
          maxWidth: '85%',
          px: 1.75,
          py: 1.25,
          bgcolor: BRAND.teal,
          color: '#fff',
          borderRadius: '16px 16px 4px 16px',
        }}
      >
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {entry.content}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', maxWidth: '92%' }}>
      <BotAvatar />

      <Box sx={{ minWidth: 0 }}>
        <Box
          sx={{
            px: 1.75,
            py: 1.25,
            borderRadius: '16px 16px 16px 4px',
            border: '1px solid',
            // Bong bóng lỗi đổi màu chứ không đổi vị trí: nó vẫn là lượt trả
            // lời của bot, chỉ khác là chưa trả lời được.
            borderColor: entry.isError ? BRAND.danger : 'divider',
            bgcolor: entry.isError ? 'rgba(214,69,69,.06)' : '#fff',
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {entry.content}
          </Typography>

          {entry.isError && (
            <Button
              size="small"
              color="error"
              startIcon={<RefreshRoundedIcon />}
              onClick={onRetry}
              sx={{ mt: 0.5, py: 0.25, px: 1, minHeight: 0 }}
            >
              Gửi lại
            </Button>
          )}
        </Box>

        {entry.products && entry.products.length > 0 && (
          <ChatProductList products={entry.products} onOpenProduct={onOpenProduct} />
        )}
      </Box>
    </Box>
  )
}
