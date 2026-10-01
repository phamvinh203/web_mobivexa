import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { blogKeys, getPosts } from '../services/Blog/BlogService'
import type { BlogPostListQuery } from '../services/Blog/BlogTypes'

/**
 * Danh sách bài viết công khai — dùng chung cho `/tin-tuc` (không filter),
 * `/tin-tuc/danh-muc/:slug` (`category`), `/tin-tuc/tag/:slug` (`tag`), và
 * `BlogSection` ở trang chủ (`limit: 3`, chưa nối vì `BlogSection.tsx` đang có
 * người khác sửa dở — xem dev-notes.md).
 *
 * `enabled` để `BlogListPage` tắt hẳn query này khi đang ở chế độ tìm kiếm
 * (`useBlogSearch` đảm nhận) mà vẫn gọi hook đúng thứ tự (rules of hooks).
 */
export function useBlogPosts(query: BlogPostListQuery, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: blogKeys.posts(query),
    queryFn: () => getPosts(query),
    // Đổi trang/danh mục thì giữ lưới cũ thay vì đập về skeleton
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  })
}
