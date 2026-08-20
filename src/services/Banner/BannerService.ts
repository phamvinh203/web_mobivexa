/**
 * Banner API — phần công khai của be_mobivexa/src/routes/banner.route.ts
 *
 *   getBanners          GET /banners             200   ?position=HERO|LEFT|RIGHT|HORIZONTAL
 *   getBannerPositions  GET /banners/positions   200
 */
import axiosInstance from '../../config/axiosInstance'
import type { BannerListQuery, BannerListResponse, BannerPositionsResponse } from './BannerTypes'

export const bannerKeys = {
  all: ['banners'] as const,
  list: (query: BannerListQuery = {}) => ['banners', 'list', query] as const,
  positions: ['banners', 'positions'] as const,
}

/** Banner đang bật, sắp theo sortOrder tăng dần rồi mới nhất trước. */
export async function getBanners(query: BannerListQuery = {}): Promise<BannerListResponse> {
  const { data } = await axiosInstance.get<BannerListResponse>('/banners', { params: query })
  return data
}

/**
 * Danh sách vị trí kèm nhãn tiếng Việt do BE sinh từ enum Prisma — thêm vị trí
 * mới ở BE thì FE tự có, không phải sửa hằng số.
 */
export async function getBannerPositions(): Promise<BannerPositionsResponse> {
  const { data } = await axiosInstance.get<BannerPositionsResponse>('/banners/positions')
  return data
}
