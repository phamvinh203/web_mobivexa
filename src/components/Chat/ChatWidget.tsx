import { lazy, Suspense, useState } from 'react'
import Box from '@mui/material/Box'
import Fab from '@mui/material/Fab'
import Grow from '@mui/material/Grow'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import Badge from '@mui/material/Badge'
import { useTheme } from '@mui/material/styles'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import { useChat } from '../../hooks/useChat'
import { useSupportChat } from '../../hooks/useSupportChat'
import { useCompareBarVisible } from '../../hooks/useCompareBarVisible'
import { BRAND } from '../../config/brand'

// Khung chat kéo theo DOMPurify (~11KB gzip) mà chỉ cần khi khách bấm mở — tách khỏi bundle chính
const ChatPanel = lazy(() => import('./ChatPanel'))

/**
 * Chiều cao CompareBar đo được trên desktop: py 1.5 (24) + thumbnail 44 + viền = 69.
 *
 * Hằng số chứ không đo bằng ResizeObserver: đây chỉ là khoảng tránh cho nút nổi,
 * và khay có flexWrap nên màn hẹp có thể cao hơn một dòng — làm tròn lên cho dư.
 */
const COMPARE_BAR_OFFSET = 72
const EDGE_GAP = 16

/**
 * Nút chat nổi + khung hội thoại, mount MỘT LẦN ở App nên có mặt trên mọi trang
 * của web khách (web admin là app riêng 5002 nên không cần lọc route nào).
 *
 * Đặt ở App chứ không phải Layout là có chủ đích: Layout không bao các trang
 * đăng nhập/đăng ký, mà widget nằm ngoài <Routes> thì trạng thái hội thoại còn
 * nguyên khi khách đổi trang — không phải tải lại lịch sử sau mỗi lần bấm link.
 *
 * BE trả 503 (chatbot tắt) thì hook set isChatbotDisabled → widget tự biến mất
 * khỏi mọi trang, không render nút lẻ loi bấm không được gì.
 */
export default function ChatWidget() {
  const {
    isOpen,
    open,
    close,
    entries,
    isSending,
    rateLimitSeconds,
    isChatbotDisabled,
    isSessionEnded,
    hasUnread,
    send,
    retry,
    startNewConversation,
  } = useChat()
  const [staffOpen, setStaffOpen] = useState(false)
  const support = useSupportChat(staffOpen)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  // MOBILE đang mở: khung phủ kín màn hình, thay cho "góc phải dưới"
  const isFullscreen = isOpen && isMobile

  /**
   * Nhường chỗ cho khay so sánh, nếu không nút chat nằm đúng dưới lớp khay.
   *
   * Dùng chung điều kiện với CompareBar. Sai lệch duy nhất: trên trang đăng nhập
   * (ngoài Layout nên không có khay) mà khách đang so sánh dở thì nút bị đẩy lên
   * cao thừa — góc phải dưới ở đó trống trơn nên không ảnh hưởng gì.
   */
  const compareBarVisible = useCompareBarVisible()
  const bottom = compareBarVisible ? COMPARE_BAR_OFFSET + EDGE_GAP : EDGE_GAP

  if (isChatbotDisabled) return null

  return (
    <Box
      sx={
        isFullscreen
          ? {
              // MOBILE: khung chat phủ kín màn hình (hợp đồng FE mục 3) — không
              // còn là "góc phải dưới" mà là cả viewport, trên mọi nội dung trang.
              position: 'fixed',
              inset: 0,
              zIndex: theme.zIndex.appBar,
            }
          : {
              position: 'fixed',
              right: { xs: 12, sm: EDGE_GAP },
              bottom,
              // Trên khay so sánh (cùng zIndex nhưng widget render sau), dưới Drawer
              // và Dialog — đang mở form đánh giá thì nút chat không được đè lên.
              zIndex: theme.zIndex.appBar,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 1.5,
              transition: 'bottom .2s ease',
            }
      }
    >
      <Grow in={isOpen} style={{ transformOrigin: 'bottom right' }} unmountOnExit>
        <Box sx={isFullscreen ? { width: '100%', height: '100%' } : undefined}>
          <Suspense fallback={null}>
            <ChatPanel
              entries={entries}
              isSending={isSending}
              rateLimitSeconds={rateLimitSeconds}
              isSessionEnded={isSessionEnded}
              onSend={send}
              onRetry={retry}
              onClose={close}
              onNewConversation={startNewConversation}
              staffOpen={staffOpen}
              onStaffOpenChange={(open) => {
                setStaffOpen(open)
                // Mở khung hỗ trợ = khách đã thấy tin → khấu trừ chấm ngay trong handler
                // (clear trong effect sẽ vi phạm lint set-state-in-effect).
                if (open) support.markStaffSeen()
              }}
              support={support}
            />
          </Suspense>
        </Box>
      </Grow>

      {/* Mobile đang mở panel phủ kín màn hình thì ẩn FAB — nó đè lên nút Gửi.
          Desktop giữ FAB làm nút đóng nhanh (icon X) như mọi widget chat quen thuộc. */}
      {!isFullscreen && (
        <Tooltip title={isOpen ? 'Thu gọn' : 'Chat với trợ lý'} placement="left">
          <Badge
            color="error"
            variant="dot"
            invisible={!(hasUnread || support.hasUnread) || isOpen}
            // Chấm chưa đọc phải nổi trên nền teal của FAB.
            sx={{ '& .MuiBadge-badge': { top: 6, right: 6, boxShadow: '0 0 0 2px #fff' } }}
          >
            <Fab
              color="primary"
              onClick={isOpen ? close : open}
              aria-label={isOpen ? 'Đóng khung chat' : 'Mở khung chat với trợ lý'}
              aria-expanded={isOpen}
              sx={{
                bgcolor: BRAND.teal,
                color: BRAND.ink,
                boxShadow: '0 8px 24px rgba(0,191,166,.38)',
                '&:hover': { bgcolor: BRAND.tealHover },
                // Vòng sóng nhẹ để khách nhận ra có trợ lý — tắt khi khung mở
                // (đã thấy rồi) hoặc hệ điều hành xin giảm chuyển động.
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
          </Badge>
        </Tooltip>
      )}
    </Box>
  )
}
