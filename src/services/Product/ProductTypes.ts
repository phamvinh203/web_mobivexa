/**
 * Types cho 18 endpoint trong be_mobivexa/src/routes/product.route.ts
 * (3 public + 15 admin). Shape đã đối chiếu với response thật của BE.
 */
import type { MessageResponse } from '../Auth/AuthTypes'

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

export interface Tag {
  id: string
  name: string
  slug: string
}

/** Bảng nối product ↔ tag, chỉ có ở endpoint chi tiết. */
export interface ProductTag {
  productId: string
  tagId: string
  tag: Tag
}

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

/** Listing chỉ select id/name/slug — KHÔNG phải Category/Brand đầy đủ như ở chi tiết. */
export type CategoryRef = Pick<Category, 'id' | 'name' | 'slug'>
export type BrandRef = Pick<Brand, 'id' | 'name' | 'slug'>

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

/** Chỉ admin mới dùng được isActive/isFeatured; tag và khoảng giá thì ngược lại. */
export interface AdminProductListQuery extends Omit<ProductListQuery, 'tag' | 'minPrice' | 'maxPrice'> {
  isActive?: boolean
  isFeatured?: boolean
}

// ─── GET /products/featured → 200 ─────────────────────────────────────────────

/** Tối đa 8 sản phẩm. KHÔNG kèm `category` — include của BE chỉ có brand/variants/images. */
export type FeaturedProduct = Omit<ProductListItem, 'category'>

export interface FeaturedProductsResponse {
  products: FeaturedProduct[]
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

// ─── Payload phiên bản & thông số ─────────────────────────────────────────────

/**
 * checkVariant của BE: sku không rỗng, hai giá là SỐ ≥ 0, và
 * salePrice KHÔNG được lớn hơn originalPrice.
 * SKU unique toàn hệ thống — trùng thì 409.
 */
export interface VariantPayload {
  sku: string
  color?: string
  storage?: string
  ram?: string
  imageUrl?: string
  /** Gửi lên là number, nhưng đọc về là Money (chuỗi). */
  originalPrice: number
  salePrice: number
  /** Mặc định 0 */
  stock?: number
  /** Mặc định true */
  isActive?: boolean
}

export type UpdateVariantPayload = Partial<VariantPayload>

/** Tối đa 60 dòng; label ≤ 100 ký tự, value ≤ 500. sortOrder lấy theo vị trí trong mảng. */
export interface SpecInput {
  label: string
  value: string
}

// ─── Payload sản phẩm (admin) ─────────────────────────────────────────────────

/**
 * Gửi bằng multipart/form-data vì kèm ảnh. `variants`, `tagIds`, `specs` phải
 * được JSON.stringify trước khi append — BE dùng parseJsonField để đọc lại.
 * ProductService lo việc đó, cứ truyền object bình thường.
 */
export interface CreateProductPayload {
  name: string
  /** Bỏ trống thì BE tự sinh slug từ name và tự thêm hậu tố nếu trùng. */
  slug?: string
  description?: string
  categoryId: string
  brandId: string
  isActive?: boolean
  isFeatured?: boolean
  tagIds?: string[]
  /** Bắt buộc ít nhất 1 phiên bản. */
  variants: VariantPayload[]
  specs?: SpecInput[]
}

/** PUT không đụng tới variants/specs — mỗi thứ có endpoint riêng. */
export type UpdateProductPayload = Partial<Omit<CreateProductPayload, 'variants' | 'specs'>>

// ─── Response admin ───────────────────────────────────────────────────────────

/** create → 201, update → 200. Cả hai đều trả product ĐẦY ĐỦ như endpoint chi tiết. */
export interface ProductMutationResponse extends MessageResponse {
  product: ProductDetail
}

/**
 * toggleStatus/toggleFeatured chỉ select `slug` — KHÔNG có trạng thái mới trong
 * response. Muốn biết isActive/isFeatured sau khi đổi thì phải load lại.
 */
export interface ToggleProductResponse extends MessageResponse {
  product: { slug: string }
}

/** Upload ảnh → 201, chỉ trả về số lượng đã thêm chứ không trả danh sách ảnh. */
export interface UploadProductImagesResponse extends MessageResponse {
  count: number
}

/** setCover trả về TOÀN BỘ ảnh của sản phẩm đã sắp theo sortOrder. */
export interface ProductImagesResponse extends MessageResponse {
  images: ProductImage[]
}

export interface ProductSpecsResponse extends MessageResponse {
  specs: ProductSpec[]
}

export interface VariantResponse extends MessageResponse {
  variant: ProductVariant
}
