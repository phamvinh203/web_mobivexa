/**
 * Types cho 2 endpoint CÔNG KHAI trong be_mobivexa/src/routes/category.route.ts
 *
 * Nhánh admin (/api/admin/categories: list, create, update, delete, toggle)
 * cố tình không khai — FE này là storefront, chưa có trang quản trị.
 *
 * Model Category là bản gốc — ProductTypes import lại chứ không khai trùng,
 * vì sản phẩm tham chiếu tới danh mục chứ không phải ngược lại.
 */

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  imagePublicId: string | null
  parentId: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** Listing sản phẩm chỉ select 3 field này. */
export type CategoryRef = Pick<Category, 'id' | 'name' | 'slug'>

// ─── GET /categories → 200 ────────────────────────────────────────────────────

/** Chỉ danh mục đang bật, sắp theo sortOrder rồi tên. Không phân trang. */
export interface CategoryListResponse {
  categories: Category[]
}

// ─── GET /categories/:slug → 200 ──────────────────────────────────────────────

/** Chi tiết kèm danh mục con ĐANG BẬT — listing không có field này. */
export interface CategoryDetail extends Category {
  children: Category[]
}

export interface CategoryDetailResponse {
  category: CategoryDetail
}
