import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { blogKeys, getPostBySlug, recordPostView } from '../services/Blog/BlogService'

/**
 * Chi tiết 1 bài viết công khai + tự `POST .../view` đúng 1 LẦN khi trang hiển
 * thị xong dữ liệu (FR-blog-042) — `useRef` chặn gọi lại khi query refetch do
 * window focus hoặc StrictMode double-effect. Lỗi ghi lượt xem không quan
 * trọng bằng việc đọc được bài nên bị nuốt im lặng, không toast.
 *
 * `retry: false` vì 404 (bài không tồn tại/chưa công khai — BR-blog-025) là kết
 * quả HỢP LỆ thường gặp, không phải lỗi mạng cần thử lại.
 */
export function useBlogPost(slug?: string) {
  const query = useQuery({
    queryKey: blogKeys.detail(slug ?? ''),
    queryFn: () => getPostBySlug(slug as string),
    enabled: Boolean(slug),
    retry: false,
  })

  const viewedSlugRef = useRef<string | null>(null)

  useEffect(() => {
    if (!slug || !query.data || viewedSlugRef.current === slug) return
    viewedSlugRef.current = slug
    recordPostView(slug).catch(() => {
      // im lặng bỏ qua — không chặn/toast lỗi cho một hành vi phụ (đếm lượt xem)
    })
  }, [slug, query.data])

  return query
}
