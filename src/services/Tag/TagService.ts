/**
 * Tag API — phần công khai của be_mobivexa/src/routes/tag.route.ts
 *
 *   getTags  GET /tags  200
 */
import axiosInstance from '../../config/axiosInstance'
import type { TagListResponse } from './TagTypes'

export const tagKeys = {
  all: ['tags'] as const,
  list: ['tags', 'list'] as const,
}

/** Sắp theo tên A→Z, kèm `_count.productTags` = số sản phẩm đang gắn tag. */
export async function getTags(): Promise<TagListResponse> {
  const { data } = await axiosInstance.get<TagListResponse>('/tags')
  return data
}
