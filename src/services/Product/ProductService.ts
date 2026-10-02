/**
 * Product API — phần công khai của be_mobivexa/src/routes/product.route.ts
 *
 *   getProducts          GET /products            200
 *   getFeaturedProducts  GET /products/featured   200
 *   getProductBySlug     GET /products/:slug      200
 *
 * Nhánh admin (/api/admin/products: list, detail, create, update, delete,
 * toggle status/featured, ảnh, thông số, phiên bản, tồn kho — 15 endpoint) cố
 * tình không khai: FE này là storefront, chưa có trang quản trị.
 *
 * Mỗi hàm nhận đúng MỘT tham số để cắm thẳng vào TanStack Query.
 * GIÁ TRẢ VỀ LÀ CHUỖI (Prisma Decimal) — xem type Money trong ProductTypes.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  ProductListQuery,
  ProductListResponse,
  FeaturedProductsResponse,
  ProductDetailResponse,
} from './ProductTypes'

/** Query key dùng chung để invalidate đúng chỗ. */
export const productKeys = {
  all: ['products'] as const,
  list: (query: ProductListQuery = {}) => ['products', 'list', query] as const,
  featured: ['products', 'featured'] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
}

/**
 * Danh sách sản phẩm đang bán. category/brand/tag lọc theo SLUG.
 * limit mặc định 12, tối đa 50.
 * 400 nếu minPrice/maxPrice không phải số hoặc minPrice > maxPrice.
 */
export async function getProducts(query: ProductListQuery = {}): Promise<ProductListResponse> {
  const { data } = await axiosInstance.get<ProductListResponse>('/products', { params: query })
  return data
}

/** Tối đa 8 sản phẩm nổi bật, mới nhất trước. Không kèm `category`. */
export async function getFeaturedProducts(): Promise<FeaturedProductsResponse> {
  const { data } = await axiosInstance.get<FeaturedProductsResponse>('/products/featured')
  return data
}

/** Chi tiết theo slug. 404 nếu không tồn tại HOẶC đã bị ẩn (isActive=false). */
export async function getProductBySlug(slug: string): Promise<ProductDetailResponse> {
  const { data } = await axiosInstance.get<ProductDetailResponse>(`/products/${slug}`)
  return data
}

/** Options cho mọi nơi cần danh sách sản phẩm — key và hàm gọi luôn đi cùng nhau. */
export function productListQuery(query: ProductListQuery = {}) {
  return {
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
  }
}

/**
 * Options dùng chung cho mọi nơi cần chi tiết sản phẩm (trang chi tiết,
 * useQueries của trang so sánh).
 *
 * `retry: false` phải đi kèm endpoint chứ không phải chép ở từng chỗ gọi: BE trả
 * 404 cho cả slug sai LẪN sản phẩm ngừng bán, nên thử lại 3 lần chỉ để nhận đúng
 * cái 404 đó — và trang so sánh thì treo skeleton ~7s cho mọi cột còn khoẻ.
 */
export function productDetailQuery(slug: string) {
  return {
    queryKey: productKeys.detail(slug),
    queryFn: () => getProductBySlug(slug),
    retry: false,
  }
}
