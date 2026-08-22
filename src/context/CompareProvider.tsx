import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'react-toastify'
import { CompareContext, MAX_COMPARE } from './CompareContext'
import type { CompareItem, CompareContextValue } from './CompareContext'

const STORAGE_KEY = 'mobivexa_compare'

/**
 * Danh sách so sánh KHÔNG nằm ở server: nó là thao tác duyệt hàng, không phải
 * dữ liệu tài khoản, nên khách chưa đăng nhập cũng dùng được và không tốn
 * request nào. localStorage để F5 hay mở lại tab vẫn còn nguyên lựa chọn.
 */
function readStored(): CompareItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    // Kiểm TỪNG field, kể cả imageUrl: khay render từ Layout nên nó có mặt trên
    // mọi trang, và repo không có ErrorBoundary nào. Một `imageUrl: 123` sửa tay
    // trong localStorage sẽ nổ ở cloudinaryThumb (url.indexOf) và làm trắng cả app.
    return parsed
      .filter(
        (item): item is CompareItem =>
          typeof item?.slug === 'string' &&
          typeof item?.name === 'string' &&
          (item.imageUrl === null || typeof item.imageUrl === 'string'),
      )
      .slice(0, MAX_COMPARE)
  } catch {
    return []
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>(readStored)

  useEffect(() => {
    // Danh sách rỗng thì XOÁ key: gần như mọi khách không đụng tới so sánh, ghi
    // "[]" vào localStorage của họ ngay lần mở đầu tiên là rác thuần tuý.
    if (items.length === 0) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Bấm so sánh ở tab khác thì tab này theo kịp. Không có nó thì tab nào ghi sau
  // đè tab kia — cùng lý do AuthProvider nghe sự kiện này cho phiên đăng nhập.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      setItems(readStored())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  /**
   * Quyết định và toast nằm NGOÀI updater của setItems.
   *
   * Updater truyền cho setState phải THUẦN, và StrictMode cố tình gọi nó hai lần
   * ở dev đúng để lộ chuyện đó ra — toast nằm bên trong thì mỗi lần bấm hiện hai
   * thông báo. Bản dựng production chỉ gọi một lần nên lỗi này không tự hiện ra
   * khi deploy; đừng "sửa" bằng cách tắt StrictMode.
   */
  const toggleCompare = useCallback(
    (item: CompareItem) => {
      if (items.some((entry) => entry.slug === item.slug)) {
        toast.info(`Đã bỏ "${item.name}" khỏi so sánh`)
        setItems((current) => current.filter((entry) => entry.slug !== item.slug))
        return
      }

      if (items.length >= MAX_COMPARE) {
        toast.error(`Chỉ so sánh được tối đa ${MAX_COMPARE} sản phẩm`)
        return
      }

      toast.success(`Đã thêm "${item.name}" vào so sánh`)
      // Vẫn chống trùng trong updater: `items` là bản chụp lúc render, hai cú
      // bấm trong cùng một tick sẽ cùng thấy "chưa có" và thêm hai lần.
      setItems((current) =>
        current.some((entry) => entry.slug === item.slug) ? current : [...current, item],
      )
    },
    [items],
  )

  const removeFromCompare = useCallback((slug: string) => {
    setItems((current) => current.filter((entry) => entry.slug !== slug))
  }, [])

  const clearCompare = useCallback(() => setItems([]), [])

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      isComparing: (slug: string) => items.some((entry) => entry.slug === slug),
      toggleCompare,
      removeFromCompare,
      clearCompare,
    }),
    [items, toggleCompare, removeFromCompare, clearCompare],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}
