/**
 * Category API — phần công khai của be_mobivexa/src/routes/category.route.ts
 *
 *   getCategories      GET /categories          200
 *   getCategoryBySlug  GET /categories/:slug    200
 */
import axiosInstance from '../../config/axiosInstance'
import type { CategoryListResponse, CategoryDetailResponse } from './CategoryTypes'

export const categoryKeys = {
  all: ['categories'] as const,
  list: ['categories', 'list'] as const,
  detail: (slug: string) => ['categories', 'detail', slug] as const,
}

/** Toàn bộ danh mục đang bật, sắp theo sortOrder rồi tên. Không phân trang. */
export async function getCategories(): Promise<CategoryListResponse> {
  const { data } = await axiosInstance.get<CategoryListResponse>('/categories')
  return data
}

/** Chi tiết kèm danh mục con đang bật. 404 nếu slug không tồn tại. */
export async function getCategoryBySlug(slug: string): Promise<CategoryDetailResponse> {
  const { data } = await axiosInstance.get<CategoryDetailResponse>(`/categories/${slug}`)
  return data
}
