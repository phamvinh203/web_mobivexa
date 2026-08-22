import { createContext, useContext } from 'react'

/**
 * Ảnh chụp tối thiểu của sản phẩm để dựng khay so sánh mà KHÔNG gọi API.
 *
 * Khay này render từ Layout, tức là trên MỌI trang — lưu mỗi slug rồi fetch chi
 * tiết cho từng ô là biến một dải thumbnail thành 4 request mỗi lần đổi trang.
 *
 * `slug` vừa là khoá định danh vừa là thứ dùng để tra sản phẩm (API công khai
 * chỉ có GET /products/:slug, tra theo id là nhánh admin). Nên không lưu thêm
 * `id`: hai khoá cho một thực thể là hai câu trả lời cho cùng một câu hỏi, mà
 * `id` còn phải khớp giữa payload server và ảnh chụp cũ trong localStorage.
 *
 * Đánh đổi: admin đổi tên/ảnh sau khi khách bấm so sánh thì khay hiện bản cũ.
 * Chấp nhận được với một khay tạm; trang /so-sanh vẫn tải dữ liệu mới theo slug.
 */
export interface CompareItem {
  slug: string
  name: string
  imageUrl: string | null
}

export interface CompareContextValue {
  items: CompareItem[]
  isComparing: (slug: string) => boolean
  /** Đang có rồi thì bỏ ra, chưa có thì thêm vào. Đầy thì báo và không làm gì. */
  toggleCompare: (item: CompareItem) => void
  removeFromCompare: (slug: string) => void
  clearCompare: () => void
}

/** Bốn cột đã là giới hạn của màn hình desktop; hơn nữa thì bảng phải cuộn ngang. */
export const MAX_COMPARE = 4

/**
 * Một nguồn cho đường dẫn trang so sánh: router khai route, khay dùng để điều
 * hướng VÀ để tự ẩn khi đang ở đó. Ba chỗ chép tay thì đổi route là khay lặng lẽ
 * hiện đè lên chính bảng so sánh.
 */
export const COMPARE_PATH = '/so-sanh'

export const CompareContext = createContext<CompareContextValue | null>(null)

/**
 * Provider nằm ở CompareProvider.tsx — tách đôi vì react-refresh chỉ cho file
 * .tsx export component, cùng lý do với AuthContext.
 */
export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error('useCompare must be used within CompareProvider')
  return ctx
}
