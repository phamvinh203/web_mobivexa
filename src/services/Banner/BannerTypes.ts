/**
 * Types cho 2 endpoint CÔNG KHAI trong be_mobivexa/src/routes/banner.route.ts
 *
 * Nhánh admin (/api/admin/banners: list, positions, create, update, delete,
 * toggle) cố tình không khai — FE này là storefront, chưa có trang quản trị.
 */

/** Khớp enum BannerPosition trong prisma/schema.prisma. */
export type BannerPosition = 'HERO' | 'LEFT' | 'RIGHT' | 'HORIZONTAL'

export interface Banner {
  id: string
  imageUrl: string
  imagePublicId: string
  alt: string
  /** Không bao giờ null: BE mặc định '/products' khi gửi rỗng. */
  href: string
  description: string | null
  position: BannerPosition
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

// ─── GET /banners → 200 ───────────────────────────────────────────────────────

/** Chỉ banner đang bật, sắp theo sortOrder tăng dần rồi mới nhất trước. */
export interface BannerListResponse {
  banners: Banner[]
}

/** Lọc theo vị trí; bỏ trống thì lấy tất cả. */
export interface BannerListQuery {
  position?: BannerPosition
}

// ─── GET /banners/positions → 200 ─────────────────────────────────────────────

/** Nhãn tiếng Việt do BE sinh từ enum — dùng thẳng, đừng tự dịch lại. */
export interface BannerPositionOption {
  value: BannerPosition
  label: string
}

export interface BannerPositionsResponse {
  positions: BannerPositionOption[]
}
