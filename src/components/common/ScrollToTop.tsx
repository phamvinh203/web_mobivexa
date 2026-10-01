import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Cuộn lên đầu trang khi điều hướng sang trang khác — SPA giữ nguyên vị trí
 * cuộn giữa các route, vào trang chi tiết là thấy nửa dưới trang cũ.
 *
 * Chỉcuộn khi PUSH/REPLACE (bấm link, redirect). Bấm Back/Forward (POP) thì
 * nhường trình duyệt tự khôi phục vị trí cũ của trang trước, đừng kéo người
 * dùng về đầu rồi bắt cuộn lại từ đầu.
 *
 * Đổi `?page=...` (cùng pathname) không cuộn ở đây — `PaginationBar` đã tự
 * cuộn về lưới kết quả riêng. So pathname cũ bằng ref vì lần điều hướng ĐẦU
 * TIÊN sau khi tải trang làm `navigationType` đổi POP → PUSH dù pathname
 * không đổi (bấm phân trang đầu tay) — không chặn thì instant-scroll đè lên
 * smooth-scroll của PaginationBar.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const prevPathname = useRef<string | null>(null)

  useEffect(() => {
    const changed = prevPathname.current !== pathname
    prevPathname.current = pathname
    if (!changed || navigationType === 'POP') return
    window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return null
}
