import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import Typography from '@mui/material/Typography'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import { MAX_CHAT_MESSAGE } from '../../config/chatLimits'
import { BRAND } from '../../config/brand'

/** Còn dưới ngần này ký tự mới hiện bộ đếm — hiện sớm hơn chỉ là nhiễu. */
const COUNTER_THRESHOLD = 200

interface ChatComposerProps {
  /** Đang chờ bot trả lời: khoá ô nhập để không tạo hai lượt chồng nhau. */
  isSending: boolean
  /** 429 (đếm ngược) hoặc phiên đã kết thúc — khoá hẳn, tình huống có ghi chú riêng phía trên. */
  disabled?: boolean
  /** Dòng ghi chú dưới ô nhập (đếm ngược rate-limit, hướng dẫn sau lỗi phiên...). */
  notice?: string
  onSend: (message: string) => void
  autoFocus: boolean
}

export default function ChatComposer({ isSending, disabled = false, notice, onSend, autoFocus }: ChatComposerProps) {
  const [draft, setDraft] = useState('')

  const canSend = draft.trim() !== '' && !isSending && !disabled

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSend) return

    onSend(draft)
    setDraft('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    // Bộ gõ tiếng Việt (và mọi IME) dùng Enter để chốt từ đang gõ dở. Gửi lúc
    // đó là cắt mất chữ cuối, nên phải chờ IME xong đã.
    if (event.nativeEvent.isComposing) return

    event.preventDefault()
    if (canSend) {
      onSend(draft)
      setDraft('')
    }
  }

  const remaining = MAX_CHAT_MESSAGE - draft.length

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ p: 1.25, borderTop: '1px solid', borderColor: 'divider', bgcolor: '#fff' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
        <InputBase
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Bạn cần tư vấn gì?"
          multiline
          maxRows={4}
          autoFocus={autoFocus}
          disabled={disabled}
          // maxLength thay vì tự cắt trong onChange: trình duyệt chặn ngay lúc
          // gõ, khỏi phải sửa con trỏ nhảy lung tung khi dán văn bản dài.
          slotProps={{ input: { maxLength: MAX_CHAT_MESSAGE, 'aria-label': 'Nội dung tin nhắn' } }}
          sx={{
            flex: 1,
            px: 1.75,
            py: 1,
            fontSize: 14,
            borderRadius: 2,
            bgcolor: BRAND.paper,
            border: '1px solid',
            borderColor: 'divider',
            transition: 'border-color .15s, background-color .15s',
            '&:focus-within': { borderColor: BRAND.teal, bgcolor: '#fff' },
          }}
        />

        <IconButton
          type="submit"
          disabled={!canSend}
          aria-label="Gửi tin nhắn"
          sx={{
            width: 42,
            height: 42,
            flexShrink: 0,
            color: BRAND.ink,
            bgcolor: BRAND.teal,
            '&:hover': { bgcolor: BRAND.tealHover },
            '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled' },
          }}
        >
          <SendRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      {notice ? (
        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: 'warning.main' }}>
          {notice}
        </Typography>
      ) : (
        remaining <= COUNTER_THRESHOLD && (
          <Typography
            variant="caption"
            sx={{ display: 'block', mt: 0.5, textAlign: 'right', color: remaining === 0 ? 'error.main' : 'text.secondary' }}
          >
            Còn {remaining} ký tự
          </Typography>
        )
      )}
    </Box>
  )
}
