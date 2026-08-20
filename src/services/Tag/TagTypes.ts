/**
 * Types cho endpoint CÔNG KHAI trong be_mobivexa/src/routes/tag.route.ts
 *
 * Nhánh admin (/api/admin/tags: list, create, delete) cố tình không khai —
 * FE này là storefront, chưa có trang quản trị.
 */

export interface Tag {
  id: string
  name: string
  slug: string
}

// ─── GET /tags → 200 ──────────────────────────────────────────────────────────

/**
 * getTags() của BE include `_count.productTags` nên listing có thêm field này —
 * KHÁC với tag lồng trong productTags của sản phẩm (chỉ id/name/slug).
 */
export interface TagWithCount extends Tag {
  _count: { productTags: number }
}

export interface TagListResponse {
  tags: TagWithCount[]
}
