import { useQuery } from '@tanstack/react-query'
import { bannerKeys, getBanners } from '../services/Banner/BannerService'
import { groupByPosition } from '../services/Banner/bannerHelpers'
import type { Banner, BannerPosition } from '../services/Banner/BannerTypes'

interface UseBannersResult {
  /** Đã gom theo vị trí, mỗi nhóm giữ nguyên thứ tự sortOrder của BE. */
  byPosition: Record<BannerPosition, Banner[]>
  isPending: boolean
}

/**
 * Banner đang bật, gom theo vị trí. HeroBanner và BannerStrip dùng chung một
 * queryKey nên chỉ có MỘT request cho cả trang chủ.
 *
 * Lấy hết rồi tự gom thay vì gọi ?position= cho từng vị trí: BE trả toàn bộ
 * banner đang bật trong một lượt, chia nhỏ chỉ tốn thêm request.
 */
export function useBanners(): UseBannersResult {
  const { data, isPending } = useQuery({
    queryKey: bannerKeys.list(),
    queryFn: () => getBanners(),
  })

  return { byPosition: groupByPosition(data?.banners ?? []), isPending }
}
