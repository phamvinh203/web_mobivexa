import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { blogKeys, searchPosts } from '../services/Blog/BlogService'
import type { BlogSearchQuery } from '../services/Blog/BlogTypes'

/**
 * Tìm kiếm `/tin-tuc?q=` — endpoint riêng `GET /blog/search` (rate-limit
 * 20 req/phút/IP, sắp theo độ liên quan rồi mới nhất), tách khỏi `useBlogPosts`
 * vì response không có field `category`/`tag`.
 */
export function useBlogSearch(query: BlogSearchQuery, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: blogKeys.search(query),
    queryFn: () => searchPosts(query),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  })
}
