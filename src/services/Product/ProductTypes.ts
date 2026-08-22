/**
 * Types cho 3 endpoint CÔNG KHAI trong be_mobivexa/src/routes/product.route.ts.
 * Shape đã đối chiếu với response thật của BE.
 *
 * Nhánh admin (15 endpoint) cố tình không khai — FE này là storefront.
 */
// Danh mục / thương hiệu / tag thuộc module của chúng — sản phẩm chỉ tham chiếu.
// CategoryRef và BrandRef là bản hẹp mà listing sản phẩm trả về.
import type { Brand, BrandRef } from '../Brand/BrandTypes'
import type { Category, CategoryRef } from '../Category/CategoryTypes'
import type { Tag } from '../Tag/TagTypes'

// ─── Kiểu dùng chung ──────────────────────────────────────────────────────────

/**
 * Tiền tệ về dưới dạng CHUỖI, không phải số.
 *
 * originalPrice/salePrice là Prisma `Decimal`; khi serialize JSON, Decimal.js
 * trả ra chuỗi để không mất độ chính xác — đã xác nhận bằng request thật:
 * `salePrice: '31290000'`.
 *
 * Hệ quả: `variant.salePrice * qty` chạy được nhưng `a + b` thì NỐI CHUỖI, và
 * `formatVND()` (nhận number) sẽ vỡ. Dùng `formatCurrency()` của utils/currency
 * — hàm đó đã nhận `number | string` — hoặc `Number(...)` trước khi tính toán.
 */
export type Money = string

/** paginationMeta() của BE. */
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ProductVariant {
  id: string
  productId: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  imageUrl: string | null
  originalPrice: Money
  salePrice: Money
  /** Số nguyên thật, KHÔNG phải chuỗi như giá. */
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductImage {
  id: string
  productId: string
  url: string
  publicId: string
  isCover: boolean
  sortOrder: number
  createdAt: string
}

export interface ProductSpec {
  id: string
  productId: string
  label: string
  value: string
  sortOrder: number
  createdAt: string
}

/** Bảng nối product ↔ tag, chỉ có ở endpoint chi tiết. */
export interface ProductTag {
  productId: string
  tagId: string
  tag: Tag
}

/** Trường vô hướng của bảng products, dùng chung cho cả listing lẫn chi tiết. */
interface ProductBase {
  id: string
  name: string
  slug: string
  description: string | null
  categoryId: string
  brandId: string
  isActive: boolean
  isFeatured: boolean
  createdAt: string
  updatedAt: string
}

// ─── GET /products → 200 ──────────────────────────────────────────────────────

/**
 * Sản phẩm trong listing. Khác chi tiết ở 3 chỗ:
 *   - category/brand chỉ có id/name/slug
 *   - images chỉ có ẢNH BÌA (BE `take: 1`), mảng rỗng nếu sản phẩm chưa có ảnh
 *   - không kèm specs và productTags
 * Public chỉ trả variant đang bán; admin trả cả variant đã ẩn.
 */
export interface ProductListItem extends ProductBase {
  category: CategoryRef
  brand: BrandRef
  variants: ProductVariant[]
  images: ProductImage[]
}

export interface ProductListResponse {
  products: ProductListItem[]
  pagination: Pagination
}

/**
 * limit mặc định 12, tối đa 50 (LIMITS.PRODUCT / LIMITS.MAX).
 * category/brand/tag nhận SLUG chứ không phải id.
 */
export interface ProductListQuery {
  page?: number
  limit?: number
  category?: string
  brand?: string
  tag?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  sort?: ProductSort
}

export type ProductSort = 'newest' | 'oldest' | 'name_asc' | 'name_desc'

// ─── GET /products/featured → 200 ─────────────────────────────────────────────

/** Tối đa 8 sản phẩm. KHÔNG kèm `category` — include của BE chỉ có brand/variants/images. */
export type FeaturedProduct = Omit<ProductListItem, 'category'>

export interface FeaturedProductsResponse {
  products: FeaturedProduct[]
}

/**
 * Thứ ProductCard/ProductGrid/ProductSection nhận được.
 *
 * Cố tình là interface HẸP chứ không phải union ProductListItem | FeaturedProduct:
 * GET /favorites trả product theo bộ select riêng (không kèm isFeatured,
 * description, categoryId...) nhưng vẫn đủ để dựng card. Union sẽ chặn nó, còn
 * bộ này thì cả ba nguồn — listing, featured, yêu thích — đều thoả.
 */
export interface ProductCardItem {
  id: string
  name: string
  slug: string
  brand: BrandRef
  variants: ProductVariant[]
  /** Chỉ ảnh bìa (BE `take: 1`), rỗng nếu sản phẩm chưa có ảnh. */
  images: ProductImage[]
  /** Vắng ở payload yêu thích — card chỉ ẩn badge "Nổi bật". */
  isFeatured?: boolean
}

// ─── GET /products/:slug → 200 ────────────────────────────────────────────────

/** Chi tiết: category/brand ĐẦY ĐỦ, kèm specs và productTags. 404 nếu isActive=false. */
export interface ProductDetail extends ProductBase {
  category: Category
  brand: Brand
  variants: ProductVariant[]
  images: ProductImage[]
  specs: ProductSpec[]
  productTags: ProductTag[]
}

export interface ProductDetailResponse {
  product: ProductDetail
}
