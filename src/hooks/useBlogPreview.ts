import { useQuery } from '@tanstack/react-query'
import { blogKeys, getPostByPreviewToken } from '../services/Blog/BlogService'

/**
 * Xem trước bản nháp qua token (ADR-blog-006) — KHÔNG gọi `recordPostView`
 * (contract: preview không tăng `viewCount`). `retry: false` vì token
 * sai/hết hạn trả 404 ổn định, thử lại không giúp gì.
 */
export function useBlogPreview(token?: string) {
  return useQuery({
    queryKey: blogKeys.preview(token ?? ''),
    queryFn: () => getPostByPreviewToken(token as string),
    enabled: Boolean(token),
    retry: false,
  })
}
