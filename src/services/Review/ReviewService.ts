/**
 * Review API — phần công khai + khách hàng của
 * be_mobivexa/src/routes/review.route.ts
 *
 * Công khai
 *   getProductReviews    GET    /products/:slug/reviews          200
 *   getProductReviewSummary GET /products/:slug/reviews/summary  200
 *
 * Cần đăng nhập
 *   getPendingReviews    GET    /users/me/reviews/pending        200
 *   getMyReviews         GET    /users/me/reviews                200
 *   createReview         POST   /order-items/:orderItemId/review 201  multipart
 *   updateReview         PUT    /reviews/:id                     200  multipart
 *   deleteMyReview       DELETE /reviews/:id                     204  KHÔNG có body
 *   toggleHelpful        POST   /reviews/:id/helpful             200
 *
 * Nhánh admin (/api/admin/reviews) cố tình không khai.
 *
 * Nhiều endpoint ở module này trả THẲNG object/mảng thay vì bọc trong key —
 * xem ghi chú từng type trong ReviewTypes.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  ReviewListQuery,
  ReviewListResponse,
  ReviewSummaryResponse,
  PendingReviewsResponse,
  MyReviewsResponse,
  CreateReviewPayload,
  UpdateReviewPayload,
  ReviewMutationResponse,
  ToggleHelpfulResponse,
} from './ReviewTypes'

export const reviewKeys = {
  all: ['reviews'] as const,
  /** Tiền tố mọi trang danh sách của một sản phẩm — tách khỏi summary để
   *  invalidate được riêng phần danh sách. */
  productLists: (slug: string) => ['reviews', 'product', slug, 'list'] as const,
  product: (slug: string, query: ReviewListQuery = {}) =>
    ['reviews', 'product', slug, 'list', query] as const,
  productSummary: (slug: string) => ['reviews', 'product', slug, 'summary'] as const,
  mine: (query: { page?: number; limit?: number } = {}) => ['reviews', 'mine', query] as const,
  pending: ['reviews', 'pending'] as const,
}

/** Ảnh đánh giá đi ở field `photos`, tối đa 5 — thừa thì BE lặng lẽ cắt bớt. */
function buildReviewFormData(fields: { rating?: number; content?: string; photos?: File[] }): FormData {
  const formData = new FormData()
  if (fields.rating !== undefined) formData.append('rating', String(fields.rating))
  if (fields.content !== undefined) formData.append('content', fields.content)
  fields.photos?.forEach((file) => formData.append('photos', file))
  return formData
}

// ─── Công khai ────────────────────────────────────────────────────────────────

/** Chỉ đánh giá đã APPROVED. 404 nếu slug sản phẩm không tồn tại. */
export async function getProductReviews(
  slug: string,
  query: ReviewListQuery = {},
): Promise<ReviewListResponse> {
  const { data } = await axiosInstance.get<ReviewListResponse>(`/products/${slug}/reviews`, {
    params: query,
  })
  return data
}

/** Điểm trung bình + phân bố sao, dùng cho khối tổng quan ở trang chi tiết. */
export async function getProductReviewSummary(slug: string): Promise<ReviewSummaryResponse> {
  const { data } = await axiosInstance.get<ReviewSummaryResponse>(`/products/${slug}/reviews/summary`)
  return data
}

// ─── Cần đăng nhập ────────────────────────────────────────────────────────────

/**
 * Sản phẩm đã nhận mà chưa đánh giá. Trả về MỘT MẢNG trần, không phân trang.
 * Phần tử `id` chính là orderItemId cần cho createReview.
 */
export async function getPendingReviews(): Promise<PendingReviewsResponse> {
  const { data } = await axiosInstance.get<PendingReviewsResponse>('/users/me/reviews/pending')
  return data
}

/** Đánh giá của chính mình, mới nhất trước, có phân trang. */
export async function getMyReviews(
  query: { page?: number; limit?: number } = {},
): Promise<MyReviewsResponse> {
  const { data } = await axiosInstance.get<MyReviewsResponse>('/users/me/reviews', { params: query })
  return data
}

/**
 * Đánh giá một dòng hàng đã giao. 404 nếu dòng hàng không thuộc đơn DELIVERED
 * của mình, 409 nếu đã đánh giá rồi (mỗi orderItem chỉ một đánh giá).
 */
export async function createReview({
  orderItemId,
  ...fields
}: CreateReviewPayload): Promise<ReviewMutationResponse> {
  const { data } = await axiosInstance.post<ReviewMutationResponse>(
    `/order-items/${orderItemId}/review`,
    buildReviewFormData(fields),
  )
  return data
}

/**
 * Sửa đánh giá trong 30 ngày kể từ lúc tạo (quá hạn → 400).
 * Gửi `photos` là THAY TOÀN BỘ ảnh cũ, ảnh cũ bị xoá khỏi Cloudinary.
 */
export async function updateReview({
  id,
  ...fields
}: UpdateReviewPayload): Promise<ReviewMutationResponse> {
  const { data } = await axiosInstance.put<ReviewMutationResponse>(
    `/reviews/${id}`,
    buildReviewFormData(fields),
  )
  return data
}

/**
 * Xoá đánh giá của mình. BE trả 204 KHÔNG kèm body — nên hàm này trả void,
 * đừng đọc `data` như các delete khác (chúng trả `{ message }`).
 */
export async function deleteMyReview(id: string): Promise<void> {
  await axiosInstance.delete(`/reviews/${id}`)
}

/** Toggle: bấm lần nữa là bỏ. 404 nếu đánh giá không tồn tại hoặc chưa được duyệt. */
export async function toggleReviewHelpful(id: string): Promise<ToggleHelpfulResponse> {
  const { data } = await axiosInstance.post<ToggleHelpfulResponse>(`/reviews/${id}/helpful`)
  return data
}
