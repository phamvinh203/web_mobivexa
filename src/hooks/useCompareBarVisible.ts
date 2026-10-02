import { useLocation } from 'react-router-dom'
import { COMPARE_PATH, useCompare } from '../context/CompareContext'

/**
 * Khay so sánh có đang hiện không: phải có ít nhất một sản phẩm và không phải
 * trang so sánh (ở đó cả bảng đã là danh sách đang so). CompareBar và ChatWidget
 * dùng chung để nút chat biết đường nhường chỗ.
 */
export function useCompareBarVisible(): boolean {
  const { items } = useCompare()
  const { pathname } = useLocation()

  return items.length > 0 && pathname !== COMPARE_PATH
}
