/**
 * Product API — map 1-1 với be_mobivexa/src/routes/product.route.ts
 *
 * Public — /api/products
 *   getProducts         GET    /products                            200
 *   getFeaturedProducts GET    /products/featured                   200
 *   getProductBySlug    GET    /products/:slug                      200
 *
 * Admin — /api/admin/products (authenticate + role ADMIN|STAFF)
 *   getProductsAdmin    GET    /                                    200
 *   getProductById      GET    /:id                                 200
 *   createProduct       POST   /                                    201  multipart
 *   updateProduct       PUT    /:id                                 200  multipart
 *   deleteProduct       DELETE /:id                                 200
 *   toggleStatus        PATCH  /:id/status                          200
 *   toggleFeatured      PATCH  /:id/featured                        200
 *   uploadImages        POST   /:id/images                          201  multipart
 *   deleteImage         DELETE /:id/images/:imageId                 200
 *   setCoverImage       PATCH  /:id/images/:imageId/cover           200
 *   replaceSpecs        PUT    /:id/specs                           200
 *   createVariant       POST   /:id/variants                        201
 *   updateVariant       PUT    /:id/variants/:variantId             200
 *   deleteVariant       DELETE /:id/variants/:variantId             200
 *   updateVariantStock  PATCH  /:id/variants/:variantId/stock       200
 *
 * Mỗi hàm nhận đúng MỘT tham số để cắm thẳng vào TanStack Query.
 * GIÁ TRẢ VỀ LÀ CHUỖI (Prisma Decimal) — xem type Money trong ProductTypes.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  ProductListQuery,
  ProductListResponse,
  AdminProductListQuery,
  FeaturedProductsResponse,
  ProductDetailResponse,
  CreateProductPayload,
  UpdateProductPayload,
  ProductMutationResponse,
  ToggleProductResponse,
  UploadProductImagesResponse,
  ProductImagesResponse,
  ProductSpecsResponse,
  SpecInput,
  VariantPayload,
  UpdateVariantPayload,
  VariantResponse,
} from './ProductTypes'
import type { MessageResponse } from '../Auth/AuthTypes'

/** Query key dùng chung để mutation invalidate đúng chỗ. */
export const productKeys = {
  all: ['products'] as const,
  list: (query: ProductListQuery = {}) => ['products', 'list', query] as const,
  featured: ['products', 'featured'] as const,
  detail: (slug: string) => ['products', 'detail', slug] as const,
  adminList: (query: AdminProductListQuery = {}) => ['products', 'admin', 'list', query] as const,
  adminDetail: (id: string) => ['products', 'admin', 'detail', id] as const,
}

/**
 * variants / tagIds / specs đi qua multipart nên phải JSON.stringify —
 * parseJsonField bên BE đọc lại bằng JSON.parse. Bỏ qua field undefined để BE
 * phân biệt được "không đổi" với "đặt về rỗng".
 */
function buildProductFormData(
  payload: CreateProductPayload | UpdateProductPayload,
  images?: File[],
): FormData {
  const formData = new FormData()

  const append = (key: string, value: unknown) => {
    if (value === undefined) return
    // Mảng và object phải là JSON string; boolean/number thì String() là đủ
    // (BE đọc isActive bằng `String(isActive) !== 'false'`).
    formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
  }

  append('name', payload.name)
  append('slug', payload.slug)
  append('description', payload.description)
  append('categoryId', payload.categoryId)
  append('brandId', payload.brandId)
  append('isActive', payload.isActive)
  append('isFeatured', payload.isFeatured)
  append('tagIds', payload.tagIds)
  append('variants', (payload as CreateProductPayload).variants)
  append('specs', (payload as CreateProductPayload).specs)

  // Field name phải là 'images', tối đa 10 file (uploadImage.array('images', 10))
  images?.forEach((file) => formData.append('images', file))

  return formData
}

// ─── Public ───────────────────────────────────────────────────────────────────

/**
 * Danh sách sản phẩm đang bán. category/brand/tag lọc theo SLUG.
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

// ─── Admin: sản phẩm ──────────────────────────────────────────────────────────

/** Như getProducts nhưng thấy cả sản phẩm/phiên bản đã ẩn, lọc thêm isActive/isFeatured. */
export async function getProductsAdmin(
  query: AdminProductListQuery = {},
): Promise<ProductListResponse> {
  const { data } = await axiosInstance.get<ProductListResponse>('/admin/products', { params: query })
  return data
}

/** Chi tiết theo id, thấy được cả sản phẩm đang ẩn. */
export async function getProductById(id: string): Promise<ProductDetailResponse> {
  const { data } = await axiosInstance.get<ProductDetailResponse>(`/admin/products/${id}`)
  return data
}

/**
 * Tạo sản phẩm kèm phiên bản, thông số, tag và ảnh trong một request.
 * Ảnh đầu tiên tự thành ảnh bìa. 400 nếu danh mục/thương hiệu/tag không tồn tại,
 * 409 nếu SKU trùng.
 */
export async function createProduct({
  images,
  ...payload
}: CreateProductPayload & { images?: File[] }): Promise<ProductMutationResponse> {
  const { data } = await axiosInstance.post<ProductMutationResponse>(
    '/admin/products',
    buildProductFormData(payload, images),
  )
  return data
}

/**
 * Sửa thông tin sản phẩm. KHÔNG đụng tới variants/specs — dùng endpoint riêng.
 * Ảnh gửi kèm được THÊM vào cuối danh sách, không thay thế ảnh cũ.
 * Gửi tagIds sẽ thay toàn bộ tag hiện có; bỏ qua field thì giữ nguyên.
 */
export async function updateProduct({
  id,
  images,
  ...payload
}: UpdateProductPayload & { id: string; images?: File[] }): Promise<ProductMutationResponse> {
  const { data } = await axiosInstance.put<ProductMutationResponse>(
    `/admin/products/${id}`,
    buildProductFormData(payload, images),
  )
  return data
}

/** Xoá sản phẩm; variant, ảnh, spec, tag xoá theo (cascade) và ảnh Cloudinary bị huỷ. */
export async function deleteProduct(id: string): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(`/admin/products/${id}`)
  return data
}

/** Lật isActive. Response chỉ có slug — muốn biết trạng thái mới thì load lại. */
export async function toggleProductStatus(id: string): Promise<ToggleProductResponse> {
  const { data } = await axiosInstance.patch<ToggleProductResponse>(`/admin/products/${id}/status`)
  return data
}

/** Lật isFeatured. Cũng chỉ trả về slug. */
export async function toggleProductFeatured(id: string): Promise<ToggleProductResponse> {
  const { data } = await axiosInstance.patch<ToggleProductResponse>(`/admin/products/${id}/featured`)
  return data
}

// ─── Admin: ảnh ───────────────────────────────────────────────────────────────

/**
 * Thêm ảnh vào sản phẩm đã có, tối đa 10 file mỗi lần. Chỉ đặt ảnh bìa nếu sản
 * phẩm CHƯA có ảnh nào. Response chỉ trả về số lượng, muốn danh sách thì load lại.
 * 400 nếu không gửi file nào.
 */
export async function uploadProductImages({
  id,
  images,
}: {
  id: string
  images: File[]
}): Promise<UploadProductImagesResponse> {
  const formData = new FormData()
  images.forEach((file) => formData.append('images', file))

  const { data } = await axiosInstance.post<UploadProductImagesResponse>(
    `/admin/products/${id}/images`,
    formData,
  )
  return data
}

/** Xoá ảnh. Nếu xoá đúng ảnh bìa, BE tự nâng ảnh sortOrder nhỏ nhất lên làm bìa. */
export async function deleteProductImage({
  id,
  imageId,
}: {
  id: string
  imageId: string
}): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(
    `/admin/products/${id}/images/${imageId}`,
  )
  return data
}

/** Đặt ảnh bìa. Trả về toàn bộ ảnh đã sắp lại nên không cần load lại. */
export async function setProductCoverImage({
  id,
  imageId,
}: {
  id: string
  imageId: string
}): Promise<ProductImagesResponse> {
  const { data } = await axiosInstance.patch<ProductImagesResponse>(
    `/admin/products/${id}/images/${imageId}/cover`,
  )
  return data
}

// ─── Admin: thông số kỹ thuật ─────────────────────────────────────────────────

/**
 * Thay TOÀN BỘ bảng thông số bằng mảng gửi lên — không có CRUD từng dòng.
 * Thứ tự trong mảng chính là thứ tự hiển thị. Mảng rỗng = xoá sạch thông số.
 * Tối đa 60 dòng, label ≤ 100 ký tự, value ≤ 500.
 */
export async function replaceProductSpecs({
  id,
  specs,
}: {
  id: string
  specs: SpecInput[]
}): Promise<ProductSpecsResponse> {
  const { data } = await axiosInstance.put<ProductSpecsResponse>(`/admin/products/${id}/specs`, {
    specs,
  })
  return data
}

// ─── Admin: phiên bản ─────────────────────────────────────────────────────────

/** Thêm phiên bản. 409 nếu SKU đã tồn tại ở bất kỳ sản phẩm nào. */
export async function createVariant({
  id,
  ...payload
}: VariantPayload & { id: string }): Promise<VariantResponse> {
  const { data } = await axiosInstance.post<VariantResponse>(
    `/admin/products/${id}/variants`,
    payload,
  )
  return data
}

/**
 * Sửa phiên bản. Route này KHÔNG chạy validateVariant nên ràng buộc
 * salePrice ≤ originalPrice không được kiểm — FE phải tự chặn.
 */
export async function updateVariant({
  id,
  variantId,
  ...payload
}: UpdateVariantPayload & { id: string; variantId: string }): Promise<VariantResponse> {
  const { data } = await axiosInstance.put<VariantResponse>(
    `/admin/products/${id}/variants/${variantId}`,
    payload,
  )
  return data
}

/** Xoá phiên bản. 409 nếu đó là phiên bản cuối cùng — sản phẩm phải còn ít nhất một. */
export async function deleteVariant({
  id,
  variantId,
}: {
  id: string
  variantId: string
}): Promise<MessageResponse> {
  const { data } = await axiosInstance.delete<MessageResponse>(
    `/admin/products/${id}/variants/${variantId}`,
  )
  return data
}

/** Cập nhật tồn kho. stock phải là số nguyên không âm, không thì 400. */
export async function updateVariantStock({
  id,
  variantId,
  stock,
}: {
  id: string
  variantId: string
  stock: number
}): Promise<VariantResponse> {
  const { data } = await axiosInstance.patch<VariantResponse>(
    `/admin/products/${id}/variants/${variantId}/stock`,
    { stock },
  )
  return data
}
