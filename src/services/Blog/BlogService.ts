/**
 * Blog API — phần CÔNG KHAI của be_mobivexa/src/routes/blog.route.ts (`/api/blog`).
 *
 *   getPosts               GET /blog/posts                 200
 *   searchPosts            GET /blog/search                200
 *   getPostBySlug          GET /blog/posts/:slug            200
 *   recordPostView         POST /blog/posts/:slug/view      204
 *   getPostByPreviewToken  GET /blog/preview/:token         200
 *   getBlogCategories      GET /blog/categories             200
 *
 * Xem docs/blog/architecture/api-contract.md Mục 2.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  BlogCategoriesResponse,
  BlogPostDetailResponse,
  BlogPostListQuery,
  BlogPostListResponse,
  BlogPreviewResponse,
  BlogSearchQuery,
  BlogSearchResponse,
} from './BlogTypes'

export const blogKeys = {
  all: ['blog'] as const,
  posts: (query: BlogPostListQuery) => ['blog', 'posts', query] as const,
  search: (query: BlogSearchQuery) => ['blog', 'search', query] as const,
  detail: (slug: string) => ['blog', 'post', slug] as const,
  preview: (token: string) => ['blog', 'preview', token] as const,
  categories: ['blog', 'categories'] as const,
}

/** Danh sách/danh mục/tag/trang chủ (`limit=3`). Không có bài → `posts: []` (EC-blog-014). */
export async function getPosts(query: BlogPostListQuery = {}): Promise<BlogPostListResponse> {
  const { data } = await axiosInstance.get<BlogPostListResponse>('/blog/posts', { params: query })
  return data
}

/** Tìm kiếm theo `q` — endpoint riêng, rate-limit 20 req/phút/IP (NFR-blog-007, E-blog-014). */
export async function searchPosts(query: BlogSearchQuery): Promise<BlogSearchResponse> {
  const { data } = await axiosInstance.get<BlogSearchResponse>('/blog/search', { params: query })
  return data
}

/** Chi tiết công khai. 404 khi không tồn tại/không PUBLISHED/đã xoá mềm — cùng message (BR-blog-025). */
export async function getPostBySlug(slug: string): Promise<BlogPostDetailResponse> {
  const { data } = await axiosInstance.get<BlogPostDetailResponse>(`/blog/posts/${encodeURIComponent(slug)}`)
  return data
}

/** Ghi nhận 1 lượt xem (FR-blog-042, BR-blog-024) — 204 rỗng, gọi đúng 1 lần khi trang hiển thị xong. */
export async function recordPostView(slug: string): Promise<void> {
  await axiosInstance.post(`/blog/posts/${encodeURIComponent(slug)}/view`)
}

/** Xem trước bản nháp qua token ký ngắn hạn (ADR-blog-006). KHÔNG tăng viewCount. */
export async function getPostByPreviewToken(token: string): Promise<BlogPreviewResponse> {
  const { data } = await axiosInstance.get<BlogPreviewResponse>(`/blog/preview/${encodeURIComponent(token)}`)
  return data
}

/** Menu danh mục — chỉ `isActive=true`, phẳng, FE tự dựng cây (BR-blog-030, xem `blogHelpers.ts`). */
export async function getBlogCategories(): Promise<BlogCategoriesResponse> {
  const { data } = await axiosInstance.get<BlogCategoriesResponse>('/blog/categories')
  return data
}
