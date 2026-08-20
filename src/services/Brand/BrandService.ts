/**
 * Brand API — phần công khai của be_mobivexa/src/routes/brand.route.ts
 *
 *   getBrands       GET /brands          200
 *   getBrandBySlug  GET /brands/:slug    200
 */
import axiosInstance from '../../config/axiosInstance'
import type { BrandListResponse, BrandDetailResponse } from './BrandTypes'

export const brandKeys = {
  all: ['brands'] as const,
  list: ['brands', 'list'] as const,
  detail: (slug: string) => ['brands', 'detail', slug] as const,
}

/** Thương hiệu đang bật, sắp theo tên A→Z. Không phân trang. */
export async function getBrands(): Promise<BrandListResponse> {
  const { data } = await axiosInstance.get<BrandListResponse>('/brands')
  return data
}

/** 404 nếu slug không tồn tại. */
export async function getBrandBySlug(slug: string): Promise<BrandDetailResponse> {
  const { data } = await axiosInstance.get<BrandDetailResponse>(`/brands/${slug}`)
  return data
}
