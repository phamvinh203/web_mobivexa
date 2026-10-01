import { PRODUCT_LIST_PATH } from '../../config/routes'
import type { Banner, BannerPosition } from './BannerTypes'

/**
 * BE đặt href = '/products' khi admin để trống
 * (be_mobivexa/src/services/banner.service.ts:34 và :53), và form admin cũng
 * gợi ý đúng chuỗi đó (admin_mobivexa BannerFormDialog, placeholder="/products").
 * Route ấy không tồn tại ở storefront này.
 *
 * Đây là lớp đệm, không phải cách sửa đúng: sửa mặc định bên BE thành
 * '/san-pham' (hoặc để href nullable nghĩa là "không có link") rồi bỏ nhánh này.
 */
const BE_DEFAULT_HREF = '/products'

export type BannerLink =
  | { kind: 'internal'; href: string }
  | { kind: 'external'; href: string }
  | { kind: 'none' }

/**
 * Phân loại link banner.
 *
 * BE KHÔNG validate href (banner.validator.ts chỉ kiểm alt và position) và form
 * admin cũng không, nên miền giá trị thật là "chuỗi bất kỳ admin gõ". Đưa hết
 * vào <Link to=...> thì link ngoài biến thành đường dẫn nội bộ và ra 404.
 */
export function classifyBannerHref(href: string): BannerLink {
  const value = href?.trim() ?? ''

  if (!value) return { kind: 'none' }
  if (value === BE_DEFAULT_HREF) return { kind: 'internal', href: PRODUCT_LIST_PATH }
  if (/^https?:\/\//i.test(value)) return { kind: 'external', href: value }
  if (value.startsWith('/')) return { kind: 'internal', href: value }

  // Không phải đường dẫn tuyệt đối cũng không phải URL — coi như admin gõ nhầm
  return { kind: 'none' }
}

/**
 * Gom banner theo vị trí — BE trả một mảng phẳng đã sắp theo sortOrder.
 * Bốn khoá viết cứng theo enum BannerPosition; thêm vị trí mới ở BE thì phải
 * sửa cả union trong BannerTypes lẫn chỗ này.
 */
export function groupByPosition(banners: Banner[]): Record<BannerPosition, Banner[]> {
  const groups: Record<BannerPosition, Banner[]> = { HERO: [], LEFT: [], RIGHT: [], HORIZONTAL: [] }
  banners.forEach((banner) => groups[banner.position].push(banner))
  return groups
}
