import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'

/** Bề rộng nút mũi tên + lề — ô dừng lại phải nằm ngoài vùng này. */
const ARROW_SPACE = 44

const arrowSx = (side: 'left' | 'right', spent: boolean) =>
  ({
    position: 'absolute',
    top: '50%',
    [side]: -6,
    transform: 'translateY(-50%)',
    zIndex: 2,
    width: 34,
    height: 34,
    bgcolor: '#fff',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: 2,
    // Hết đường theo hướng đó thì mờ đi, NHƯNG vẫn nằm trong DOM và vẫn focus
    // được: gỡ nút đang giữ focus ra khỏi cây là trình duyệt ném focus về
    // <body>, người dùng bàn phím bị đá ngược lên đầu trang.
    opacity: spent ? 0.4 : 1,
    transition: 'opacity .2s',
    '&:hover': { bgcolor: '#fff', borderColor: spent ? 'divider' : 'primary.main' },
  }) as const

interface ScrollRowProps {
  children: ReactNode
  /** Khoảng cách giữa các ô, theo thang spacing của theme. */
  gap?: number
  prevLabel: string
  nextLabel: string
}

/**
 * Hàng cuộn ngang kèm nút trượt trái/phải và mép mờ dần.
 *
 * Nội dung vừa đủ bề ngang thì không có nút nào. Vuốt/cuộn tay vẫn dùng được
 * bình thường, nút chỉ là thêm.
 */
export default function ScrollRow({ children, gap = 1, prevLabel, nextLabel }: ScrollRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })
  const childCount = Children.count(children)

  const syncEdges = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return

    const max = el.scrollWidth - el.clientWidth
    // Trừ hao 1px: Chrome trả scrollLeft lẻ khi trình duyệt phóng to
    const next = { start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 }
    // onScroll bắn theo từng khung hình khi vuốt; đổi object mới mỗi lần là ép
    // React render lại 60 lần/giây dù hai cờ này hiếm khi đổi.
    setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next))
  }, [])

  // Phụ thuộc vào SỐ ô chứ không phải mảng children: mảng là tham chiếu mới sau
  // mỗi lần cha render, để nguyên thì mỗi cú bấm thumbnail lại dựng lại observer.
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    syncEdges()
    const observer = new ResizeObserver(syncEdges)
    observer.observe(el)
    // Phải quan sát cả từng ô: ảnh lazy-load xong mới biết ô rộng bao nhiêu, mà
    // lúc đó khung cuộn không đổi kích thước nên chỉ observe khung thì hàng đã
    // tràn mà nút vẫn chưa hiện.
    Array.from(el.children).forEach((child) => observer.observe(child))
    return () => observer.disconnect()
  }, [syncEdges, childCount])

  const scrollByPage = (direction: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    // Tới mép rồi thì trình duyệt tự chặn, không cần khoá nút
    el.scrollBy({ left: direction * (el.clientWidth - ARROW_SPACE), behavior: 'smooth' })
  }

  const scrollable = edges.start || edges.end
  const mask = `linear-gradient(90deg, ${edges.start ? 'transparent' : '#000'}, #000 ${ARROW_SPACE}px, #000 calc(100% - ${ARROW_SPACE}px), ${edges.end ? 'transparent' : '#000'})`

  return (
    <Box sx={{ position: 'relative' }}>
      {scrollable && (
        <IconButton
          size="small"
          onClick={() => scrollByPage(-1)}
          aria-label={prevLabel}
          aria-disabled={!edges.start}
          sx={arrowSx('left', !edges.start)}
        >
          <ChevronLeftRoundedIcon fontSize="small" />
        </IconButton>
      )}

      <Box
        ref={scrollerRef}
        onScroll={syncEdges}
        sx={{
          display: 'flex',
          gap,
          overflowX: 'auto',
          // Chừa chỗ cho viền/đổ bóng của ô khỏi bị cắt lúc cuộn
          py: 0.5,
          scrollSnapType: 'x proximity',
          scrollPaddingInline: `${ARROW_SPACE}px`,
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          '& > *': { flexShrink: 0, scrollSnapAlign: 'start' },
          // Chỉ làm mờ phía còn cuộn được — hết đường thì để ô hiện rõ
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {children}
      </Box>

      {scrollable && (
        <IconButton
          size="small"
          onClick={() => scrollByPage(1)}
          aria-label={nextLabel}
          aria-disabled={!edges.end}
          sx={arrowSx('right', !edges.end)}
        >
          <ChevronRightRoundedIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  )
}
