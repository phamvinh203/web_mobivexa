import { useSearchParams } from 'react-router-dom'

/**
 * Số trang lưu trên URL (`?page=`) để back/chia sẻ link giữ đúng vị trí.
 * Ba trang danh sách trước đây tự viết lại đoạn clone-URLSearchParams này.
 */
export function usePageParam(): [number, (page: number) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const setPage = (next: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(next))
    setSearchParams(params)
  }

  return [page, setPage]
}
