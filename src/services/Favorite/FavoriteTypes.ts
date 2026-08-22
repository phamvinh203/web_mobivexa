/**
 * Types cho 4 endpoint trong be_mobivexa/src/routes/favorite.route.ts.
 * Router có `router.use(authenticate)` — tất cả đều cần đăng nhập.
 */
import type { MessageResponse } from '../Auth/AuthTypes'
import type { BrandRef } from '../Brand/BrandTypes'
import type { Pagination, ProductImage, ProductVariant } from '../Product/ProductTypes'

// ─── GET /favorites → 200 ─────────────────────────────────────────────────────

/**
 * Bộ field BE chọn cho sản phẩm trong danh sách yêu thích: brand hẹp, các
 * variant đang bán sắp theo giá, chỉ ảnh bìa — không kèm trường vô hướng nào
 * ngoài id/name/slug.
 *
 * Khai ở đây chứ không mượn ProductCardItem: đó là hợp đồng PROP của card, còn
 * đây là hợp đồng WIRE của endpoint này. Hai thứ tình cờ khớp nhau nên
 * FavoriteProduct tự động dùng được cho ProductCard mà không cần import — BE
 * thêm field thì sửa ở đây, không phải nới một type ba màn hình khác đang dùng.
 */
export interface FavoriteProduct {
  id: string
  name: string
  slug: string
  brand: BrandRef
  variants: ProductVariant[]
  images: ProductImage[]
}

export interface FavoriteItem {
  /** Lúc bấm thích, KHÔNG phải ngày tạo sản phẩm. Danh sách sắp giảm dần theo nó. */
  createdAt: string
  product: FavoriteProduct
}

/** Sản phẩm bị admin ẩn (isActive=false) rơi khỏi danh sách nhưng bản ghi vẫn còn. */
export interface FavoriteListResponse {
  favorites: FavoriteItem[]
  pagination: Pagination
}

// ─── GET /favorites/ids → 200 ─────────────────────────────────────────────────

/**
 * Mảng id phẳng, KHÔNG phân trang — FE cần trọn danh sách mới tô đúng trái tim
 * trên mọi card. Khác GET /favorites ở chỗ không lọc isActive.
 */
export interface FavoriteIdsResponse {
  productIds: string[]
}

// ─── POST /favorites → 201 | 200, DELETE /favorites/:productId → 200 ──────────

/**
 * Cả hai chiều đều idempotent: thích lại món đã thích trả 200 (thay vì 409), bỏ
 * thích món chưa thích cũng 200. `favorited` là trạng thái SAU khi gọi, nên
 * dùng thẳng nó để set UI thay vì tự lật cờ ở FE.
 */
export interface FavoriteMutationResponse extends MessageResponse {
  favorited: boolean
}

/** limit mặc định 12, tối đa 50 (LIMITS.PRODUCT / LIMITS.MAX). */
export interface FavoriteListQuery {
  page?: number
  limit?: number
}
