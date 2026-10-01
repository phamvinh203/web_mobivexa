/**
 * Hiệu ứng xuất hiện dùng chung cho trang chủ. Keyframes khai ở index.css.
 *
 * - Bọc trong prefers-reduced-motion: người đã tắt chuyển động thấy ngay trạng
 *   thái cuối, không có lúc nào nội dung bị ẩn.
 * - fill-mode `backwards` chứ không phải `both`: `both` giữ transform của
 *   keyframe cuối sau khi chạy xong và đè mất transform lúc hover của card.
 */
export type EnterKeyframe = 'mv-fade-up' | 'mv-rise-in' | 'mv-glow-in'

const EASE_OUT = 'cubic-bezier(.2, .7, .2, 1)'

export function enterAnimation(keyframe: EnterKeyframe, durationMs: number, delayMs = 0) {
  return {
    '@media (prefers-reduced-motion: no-preference)': {
      animation: `${keyframe} ${durationMs}ms ${EASE_OUT} ${delayMs}ms backwards`,
    },
  }
}
