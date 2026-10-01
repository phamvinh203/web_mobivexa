import { useEffect, useRef, useState, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import { enterAnimation } from '../../config/motion'

const DURATION_MS = 600
/** Con trong [data-stagger] hiện cách nhau 60ms… */
const STAGGER_MS = 60
/** …tối đa 8 bước: lưới 12 máy không bắt người xem chờ tới con cuối. */
const MAX_STAGGER_STEPS = 8

type Phase = 'waiting' | 'running' | 'done'

function staggerRules(delayMs: number) {
  const rules: Record<string, ReturnType<typeof enterAnimation>> = {}
  for (let step = 1; step <= MAX_STAGGER_STEPS; step++) {
    // Bước cuối bắt cả con thứ 9 trở đi để chúng hiện cùng lúc với con thứ 8
    const nth = step === MAX_STAGGER_STEPS ? `n + ${step}` : `${step}`
    // nth-of-type thay nth-child: Emotion báo lỗi console với nth-child. Con
    // trong mỗi lưới cùng một loại thẻ nên đếm theo loại cũng ra đúng thứ tự
    rules[`&[data-reveal="running"] [data-stagger] > :nth-of-type(${nth})`] = enterAnimation(
      'mv-fade-up',
      DURATION_MS,
      delayMs + (step - 1) * STAGGER_MS,
    )
  }
  return rules
}

interface RevealProps {
  children: ReactNode
  /** Chờ thêm trước khi hiện, ms. */
  delayMs?: number
}

/**
 * Cho khối hiện dần + trượt lên khi cuộn tới, MỘT lần. Con nằm trong phần tử
 * có `data-stagger` (lưới sản phẩm, ô danh mục…) thì hiện lần lượt.
 *
 * Chạy xong thì gỡ luật animation: card mount về sau (đổi tab tag, đổi hãng)
 * hiện ngay chứ không chạy lại hiệu ứng lần lượt.
 */
export default function Reveal({ children, delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Không có IntersectionObserver thì bỏ hiệu ứng — thà mất chuyển động còn hơn mất nội dung
  const [phase, setPhase] = useState<Phase>(() =>
    typeof IntersectionObserver === 'undefined' ? 'done' : 'waiting',
  )

  useEffect(() => {
    const el = ref.current
    if (!el || phase !== 'waiting') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setPhase('running')
      },
      // Tính theo màn hình chứ không theo tỉ lệ khối: lưới "Tất cả" trên mobile
      // cao hơn 2 màn hình, threshold theo % khối sẽ không bao giờ chạm tới
      { rootMargin: '0px 0px -15% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [phase])

  useEffect(() => {
    if (phase !== 'running') return
    const total = delayMs + (MAX_STAGGER_STEPS - 1) * STAGGER_MS + DURATION_MS
    const timer = setTimeout(() => setPhase('done'), total)
    return () => clearTimeout(timer)
  }, [phase, delayMs])

  return (
    <Box
      ref={ref}
      data-reveal={phase}
      sx={{
        '@media (prefers-reduced-motion: no-preference)': {
          '&[data-reveal="waiting"]': { opacity: 0 },
        },
        '&[data-reveal="running"]': enterAnimation('mv-fade-up', DURATION_MS, delayMs),
        ...staggerRules(delayMs),
      }}
    >
      {children}
    </Box>
  )
}
