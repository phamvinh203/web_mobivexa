import { useLocation } from 'react-router-dom'
import Box from '@mui/material/Box'
import Fab from '@mui/material/Fab'
import Grow from '@mui/material/Grow'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import ChatPanel from './ChatPanel'
import { useChat } from '../../hooks/useChat'
import { COMPARE_PATH, useCompare } from '../../context/CompareContext'
import { BRAND } from '../../config/brand'

/**
 * Chiều cao CompareBar đo được trên desktop: py 1.5 (24) + thumbnail 44 + viền = 69.
 *
 * Hằng số chứ không đo bằng ResizeObserver: đây chỉ là khoảng tránh cho nút nổi,
 * và khay có flexWrap nên màn hẹp có thể cao hơn một dòng — làm tròn lên cho dư.
 */
const COMPARE_BAR_OFFSET = 72
const EDGE_GAP = 16

/**
 * Nút chat nổi + khung hội thoại, mount MỘT LẦN ở App nên có mặt trên mọi trang.
 *
 * Đặt ở App chứ không phải Layout là có chủ đích: Layout không bao các trang
 * đăng nhập/đăng ký, mà widget nằm ngoài <Routes> thì trạng thái hội thoại còn
 * nguyên khi khách đổi trang — không phải tải lại lịch sử sau mỗi lần bấm link.
 */
export default function ChatWidget() {
  const { isOpen, open, close, entries, isRestoring, isSending, send, retry, startNewConversation } = useChat()
  const { items } = useCompare()
  const { pathname } = useLocation()
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  /**
   * Nhường chỗ cho khay so sánh, nếu không nút chat nằm đúng dưới lớp khay.
   *
   * Điều kiện chép theo CompareBar. Sai lệch duy nhất: trên trang đăng nhập
   * (ngoài Layout nên không có khay) mà khách đang so sánh dở thì nút bị đẩy lên
   * cao thừa — góc phải dưới ở đó trống trơn nên không ảnh hưởng gì.
   */
  const compareBarVisible = items.length > 0 && pathname !== COMPARE_PATH
  const bottom = compareBarVisible ? COMPARE_BAR_OFFSET + EDGE_GAP : EDGE_GAP

  return (
    <Box
      sx={{
        position: 'fixed',
        right: { xs: 12, sm: EDGE_GAP },
        bottom,
        // Trên khay so sánh (cùng zIndex nhưng widget render sau), dưới Drawer
        // và Dialog — đang mở form đánh giá thì nút chat không được đè lên.
        zIndex: (theme) => theme.zIndex.appBar,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 1.5,
        transition: 'bottom .2s ease',
      }}
    >
      <Grow in={isOpen} style={{ transformOrigin: 'bottom right' }} unmountOnExit>
        <Box>
          <ChatPanel
            entries={entries}
            isRestoring={isRestoring}
            isSending={isSending}
            onSend={send}
            onRetry={retry}
            onClose={close}
            onNewConversation={startNewConversation}
          />
        </Box>
      </Grow>

      <Tooltip title={isOpen ? 'Thu gọn' : 'Chat với trợ lý'} placement="left">
        <Fab
          color="primary"
          onClick={isOpen ? close : open}
          aria-label={isOpen ? 'Đóng khung chat' : 'Mở khung chat với trợ lý'}
          aria-expanded={isOpen}
          sx={{
            position: 'relative',
            background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.blue})`,
            boxShadow: '0 8px 24px rgba(0,191,166,.38)',
            '&:hover': { background: `linear-gradient(135deg, ${BRAND.tealHover}, ${BRAND.blue})` },
            // Vòng sóng nhẹ để khách nhận ra có trợ lý — tắt khi khung đang mở
            // (đã thấy rồi thì không cần gọi nữa) và khi hệ điều hành xin giảm
            // chuyển động.
            '&::after':
              isOpen || reduceMotion
                ? undefined
                : {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    border: `2px solid ${BRAND.teal}`,
                    animation: 'chatFabPulse 2.4s ease-out infinite',
                  },
            '@keyframes chatFabPulse': {
              '0%': { transform: 'scale(1)', opacity: 0.6 },
              '70%': { transform: 'scale(1.45)', opacity: 0 },
              '100%': { transform: 'scale(1.45)', opacity: 0 },
            },
          }}
        >
          {isOpen ? <CloseRoundedIcon /> : <SupportAgentRoundedIcon />}
        </Fab>
      </Tooltip>
    </Box>
  )
}
