import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { alpha } from '@mui/material/styles'
import { BRAND } from '../../config/brand'

/** 5 chip mở màn — ghim cứng theo docs/chatbot-plan.md mục 3. */
const QUICK_REPLIES = [
  'Tư vấn theo ngân sách',
  'Pin trâu — dùng lâu',
  'Chơi game / cấu hình mạnh',
  'Máy cho bố mẹ, người già',
  'Ưu đãi hôm nay',
]

interface QuickRepliesProps {
  onPick: (message: string) => void
}

/** Câu hỏi mồi cho khung trống: bấm là gửi luôn, khách không phải gõ. */
export default function QuickReplies({ onPick }: QuickRepliesProps) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pl: 4.5 }}>
      {QUICK_REPLIES.map((reply) => (
        <Chip
          key={reply}
          label={reply}
          variant="outlined"
          size="small"
          onClick={() => onPick(reply)}
          sx={{
            bgcolor: '#fff',
            height: 'auto',
            py: 0.5,
            '& .MuiChip-label': { whiteSpace: 'normal', fontSize: 12.5 },
            transition: 'border-color .15s, background-color .15s',
            '&:hover': { borderColor: BRAND.teal, bgcolor: alpha(BRAND.teal, 0.08) },
          }}
        />
      ))}
    </Box>
  )
}
