import Box from '@mui/material/Box'
import { BotAvatar } from './MessageBubble'
import { BRAND } from '../../config/brand'

const DOTS = [0, 1, 2]

/**
 * Ba chấm nhấp nháy trong lúc chờ BE trả lời.
 *
 * Đáng công làm vì một lượt có thể mất vài giây: chat.service.ts cho model chạy
 * tới 3 vòng gọi công cụ (tra sản phẩm rồi mới trả lời). Không có dấu hiệu gì
 * thì khách tưởng bấm hụt và gửi lại lần nữa.
 */
export default function ChatTypingIndicator() {
  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
      <BotAvatar />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.6,
          px: 2,
          py: 1.5,
          bgcolor: '#fff',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px 16px 16px 4px',
          '@keyframes chatTypingDot': {
            '0%, 80%, 100%': { opacity: 0.25, transform: 'translateY(0)' },
            '40%': { opacity: 1, transform: 'translateY(-3px)' },
          },
        }}
      >
        {DOTS.map((index) => (
          <Box
            key={index}
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: BRAND.slate,
              animation: 'chatTypingDot 1.2s infinite ease-in-out',
              animationDelay: `${index * 0.16}s`,
            }}
          />
        ))}
      </Box>
    </Box>
  )
}
