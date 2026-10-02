import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import useMediaQuery from '@mui/material/useMediaQuery'
import BrandPill, { PILL_WIDTH, PILL_HEIGHT } from './BrandPill'
import SectionHeading from './SectionHeading'
import ScrollRow from '../common/ScrollRow'
import { useBrands } from '../../hooks/useBrands'
import type { Brand } from '../../services/Brand/BrandTypes'

/** Khoảng cách giữa các ô, tính bằng px vì phần toán của dải chạy cần px. */
const GAP_PX = 16
/** Chậm thôi: đủ để đọc tên hãng và bấm trúng, không thành băng chuyền. */
const SECONDS_PER_BRAND = 3
const MIN_DURATION = 18

/**
 * Một lượt danh sách hãng. `paddingRight` bằng đúng khoảng cách để bề rộng lượt
 * này là n×(pill + gap) chẵn — nhờ vậy dịch đúng một lượt là khớp mắt xích.
 */
function BrandRow({ brands, decorative }: { brands: Brand[]; decorative: boolean }) {
  return (
    <Box
      sx={{ display: 'flex', gap: `${GAP_PX}px`, pr: `${GAP_PX}px` }}
      aria-hidden={decorative || undefined}
    >
      {brands.map((brand) => (
        <BrandPill key={brand.id} brand={brand} decorative={decorative} />
      ))}
    </Box>
  )
}

/**
 * Hàng thương hiệu ngay dưới hero — chỗ trước đây là danh mục.
 *
 * Chạy ngang thành một dòng duy nhất thay vì xuống dòng: 9 hãng × 148px đã rộng
 * hơn Container nên bản cũ vỡ thành hai dòng lệch nhau. Dừng khi rê chuột, khi
 * tab tới, và khi cuộn khỏi tầm mắt.
 */
export default function BrandStrip() {
  const { brands, isPending } = useBrands()
  // Người tắt hiệu ứng chuyển động thì cho cuộn tay, đừng ép nhìn dải tự chạy
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const frameRef = useRef<HTMLDivElement>(null)
  // Đo bề ngang thật thay vì đoán theo Container: số lượt cần nhân phụ thuộc
  // vào chỗ trống phải lấp, mà điện thoại cần ít lượt hơn desktop.
  const [frameWidth, setFrameWidth] = useState(0)
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return

    const resizeObserver = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width))
    resizeObserver.observe(el)
    // Dải chạy vô tận nằm gần đầu trang: cuộn xuống dưới rồi mà vẫn để nó chạy
    // là bắt GPU ghép lại một lớp ~3000px suốt phiên làm việc.
    const intersectionObserver = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    )
    intersectionObserver.observe(el)

    return () => {
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
    }
    // `frameRef` chỉ được gắn khi đã tải xong và không bật reduce-motion — chạy lại
    // theo hai cờ đó, không thì lần tải đầu (cache lạnh) effect đã chạy khi chưa có khung.
  }, [isPending, reduceMotion])

  if (!isPending && brands.length === 0) return null

  // Tiêu đề nằm trong component để ẩn cùng dải khi không có hãng nào
  const heading = <SectionHeading eyebrow="Thương hiệu" title="Hãng bạn tin dùng" />

  if (isPending) {
    return (
      <>
        {heading}
        <Box sx={{ display: 'flex', gap: `${GAP_PX}px`, overflow: 'hidden' }}>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              width={PILL_WIDTH}
              height={PILL_HEIGHT}
              sx={{ borderRadius: 3, flexShrink: 0 }}
            />
          ))}
        </Box>
      </>
    )
  }

  if (reduceMotion) {
    return (
      <>
        {heading}
        <ScrollRow gap={2} prevLabel="Xem thương hiệu trước" nextLabel="Xem thương hiệu tiếp theo">
          {brands.map((brand) => (
            <BrandPill key={brand.id} brand={brand} />
          ))}
        </ScrollRow>
      </>
    )
  }

  const rowWidth = brands.length * (PILL_WIDTH + GAP_PX)
  // Ít hãng thì một lượt hẹp hơn màn hình, nhân đôi thôi là mỗi vòng lộ ra một
  // khoảng trắng rồi giật về. Nhân đủ số lượt để dải luôn phủ kín bề ngang.
  const copies = Math.max(2, Math.ceil(frameWidth / rowWidth) + 1)
  const duration = Math.max(MIN_DURATION, brands.length * SECONDS_PER_BRAND)

  return (
    <>
      {heading}
      <Box
        ref={frameRef}
        sx={{
          overflowX: 'hidden',
          // Mờ dần hai mép để logo trôi vào/ra chứ không bị cắt cụt
          maskImage: 'linear-gradient(90deg, transparent, #000 56px, #000 calc(100% - 56px), transparent)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent, #000 56px, #000 calc(100% - 56px), transparent)',
          // Rê chuột hoặc tab tới thì dừng để còn bấm được
          '&:hover .brand-marquee, &:focus-within .brand-marquee': { animationPlayState: 'paused' },
          // Chừa chỗ cho viền + đổ bóng lúc hover, không thì bị overflow cắt mất
          py: 1,
        }}
      >
        <Box
          className="brand-marquee"
          sx={{
            display: 'flex',
            width: 'max-content',
            '@keyframes brandMarquee': {
              from: { transform: 'translateX(0)' },
              to: { transform: `translateX(-${100 / copies}%)` },
            },
            animation: `brandMarquee ${duration}s linear infinite`,
            animationPlayState: onScreen ? 'running' : 'paused',
          }}
        >
          {Array.from({ length: copies }, (_, i) => (
            <BrandRow key={i} brands={brands} decorative={i > 0} />
          ))}
        </Box>
      </Box>
    </>
  )
}
