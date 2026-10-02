import { memo, useMemo } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import ProductCardMini from './ProductCardMini'
import { renderChatMarkdown } from './chatMarkdown'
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
        bgcolor: BRAND.teal,
        color: BRAND.ink,
      }}
    >
      <SupportAgentRoundedIcon sx={{ fontSize: 17 }} />
    </Box>
  )
}

interface MessageBubbleProps {
  entry: ChatEntry
  onRetry: () => void
  /** Khách bấm sang trang sản phẩm thì đóng khung chat trên mobile (khung che kín màn hình). */
  onOpenProduct: () => void
}

/**
 * Một bong bóng hội thoại. Tin của khách nằm bên phải nền teal, tin của bot nằm
 * bên trái nền trắng kèm avatar — bố cục quen thuộc nên không cần nhãn "Bạn" /
 * "Trợ lý" chiếm chỗ trong khung rộng 380px.
 *
 * Bot: text stream dần qua renderChatMarkdown (bold/bullet/link, đã qua
 * DOMPurify); còn đang stream thì chèn con trỏ nhấp nháy ở cuối. Lỗi thì hiện
 * khối riêng màu đỏ kèm nút "Thử lại" — gửi lại đúng câu vừa hỏng.
 *
 * `memo`: mỗi delta chỉ bong bóng đang stream đổi `entry`, các bong bóng cũ (kèm
 * card sản phẩm) không cần render lại.
 */
export default memo(function MessageBubble({ entry, onRetry, onOpenProduct }: MessageBubbleProps) {
  const isUser = entry.role === 'USER'
  const html = useMemo(
    () => (entry.isError ? '' : renderChatMarkdown(entry.content)),
    [entry.isError, entry.content],
  )

  // Bot vừa được tạo lượt trả lời nhưng chữ/card chưa kịp đổ về (useChat push
  // entry với content rỗng ngay khi gửi): bong bóng rỗng chỉ là khoảng trắng,
  // khối "đang soạn" 3 chấm ở ChatPanel đã đại diện cho giai đoạn này.
  if (
    !isUser &&
    !entry.isError &&
    entry.isStreaming &&
    entry.content === '' &&
    (entry.products?.length ?? 0) === 0
  ) {
    return null
  }

  if (isUser) {
    return (
      <Box
        sx={{
          alignSelf: 'flex-end',
          maxWidth: '85%',
          px: 1.75,
          py: 1.25,
          bgcolor: BRAND.teal,
          color: BRAND.ink,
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

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Box
          sx={{
            px: 1.75,
            py: 1.25,
            borderRadius: '16px 16px 16px 4px',
            border: '1px solid',
            // Bong bóng lỗi đổi màu chứ không đổi vị trí: vẫn là lượt trả lời của
            // bot, chỉ khác là chưa trả lời được.
            borderColor: entry.isError ? BRAND.danger : 'divider',
            bgcolor: entry.isError ? 'rgba(214,69,69,.06)' : '#fff',
          }}
        >
          {entry.isError ? (
            <>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {entry.content}
              </Typography>
              <Button
                size="small"
                color="error"
                startIcon={<RefreshRoundedIcon />}
                onClick={onRetry}
                sx={{ mt: 0.5, py: 0.25, px: 1, minHeight: 0 }}
              >
                Thử lại
              </Button>
            </>
          ) : (
            <Typography
              variant="body2"
              component="div"
              sx={{
                wordBreak: 'break-word',
                // Markdown sinh <p> từng đoạn — triệt tiêu margin để bubble gọn.
                '& p': { my: 0.5, '&:first-of-type': { mt: 0 }, '&:last-of-type': { mb: 0 } },
                '& ul, & ol': { pl: 2.5, my: 0.5 },
                '& li': { my: 0.25 },
                '& strong, & b': { fontWeight: 700 },
                '& a': { color: 'primary.dark', fontWeight: 600, textDecoration: 'underline' },
                '& code': { bgcolor: BRAND.paper, px: 0.5, borderRadius: 0.5, fontSize: 13 },
              }}
            >
              <Box component="span" dangerouslySetInnerHTML={{ __html: html }} sx={{ '& p:last-child': { display: 'inline' } }} />
              {entry.isStreaming && (
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    display: 'inline-block',
                    ml: 0.25,
                    color: BRAND.teal,
                    transform: 'translateY(1px)',
                    animation: 'chatCursorBlink 1s steps(2, start) infinite',
                    '@keyframes chatCursorBlink': { '50%': { opacity: 0 } },
                  }}
                >
                  ▍
                </Box>
              )}
            </Typography>
          )}
        </Box>

        {entry.products && entry.products.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
            {entry.products.map((product) => (
              <ProductCardMini key={product.id} product={product} onOpenProduct={onOpenProduct} />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
})
