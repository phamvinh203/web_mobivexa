/**
 * Types cho 2 endpoint CÔNG KHAI trong be_mobivexa/src/routes/brand.route.ts
 *
 * Nhánh admin (/api/admin/brands: list, create, update, delete, toggle)
 * cố tình không khai — FE này là storefront, chưa có trang quản trị.
 */

export interface Brand {
  id: string
  name: string
  slug: string
  logoUrl: string | null
  logoPublicId: string | null
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** Listing sản phẩm chỉ select 3 field này. */
export type BrandRef = Pick<Brand, 'id' | 'name' | 'slug'>

// ─── GET /brands → 200 ────────────────────────────────────────────────────────

/** Chỉ thương hiệu đang bật, sắp theo tên A→Z. Không phân trang. */
export interface BrandListResponse {
  brands: Brand[]
}

// ─── GET /brands/:slug → 200 ──────────────────────────────────────────────────

/** Không kèm quan hệ nào — khác category detail (category có children). */
export interface BrandDetailResponse {
  brand: Brand
}
