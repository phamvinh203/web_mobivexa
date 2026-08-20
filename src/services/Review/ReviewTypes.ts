/**
 * Types cho 8 endpoint CÔNG KHAI + KHÁCH HÀNG trong
 * be_mobivexa/src/routes/review.route.ts
 *
 * Nhánh admin (/api/admin/reviews: list, reply, delete) cố tình không khai.
 *
 * Lưu ý chung: mấy endpoint dưới đây TRẢ THẲNG object/mảng, không bọc trong key
 * như các module khác — đọc kỹ từng type.
 */
import type { Money, Pagination } from '../Product/ProductTypes'

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ReviewPhoto {
  id: string
  url: string
}

/** Phần biến thể đã mua, lấy từ snapshot của orderItem — có thể trống hết. */
export interface ReviewVariantInfo {
  color: string | null
  storage: string | null
  ram: string | null
}

// ─── GET /products/:slug/reviews/summary → 200 ────────────────────────────────

/** Trả thẳng object. Chỉ tính đánh giá đã APPROVED. */
export interface ReviewSummaryResponse {
  /** Làm tròn 1 chữ số; 0 nếu chưa có đánh giá nào. */
  averageRating: number
  totalCount: number
  /** Luôn đủ 5 khoá 1..5, khoá thiếu được điền 0. */
  breakdown: Record<number, number>
  /** Số ẢNH (không phải số đánh giá) có kèm ảnh. */
  withPhotoCount: number
}

// ─── GET /products/:slug/reviews → 200 ────────────────────────────────────────

export interface PublicReview {
  id: string
  rating: number
  content: string
  /** Phản hồi của shop, null nếu chưa trả lời. */
  replyContent: string | null
  repliedAt: string | null
  createdAt: string
  orderItem: ReviewVariantInfo & { sku: string }
  user: { id: string; fullName: string; avatarUrl: string | null }
  photos: ReviewPhoto[]
  /** Số lượt bấm "hữu ích". */
  _count: { helpful: number }
}

export interface ReviewListResponse {
  reviews: PublicReview[]
  pagination: Pagination
}

/** limit mặc định 10, tối đa 50. */
export interface ReviewListQuery {
  page?: number
  limit?: number
  /** Lọc đúng số sao 1..5 */
  rating?: number
  /** Chỉ đánh giá có ảnh — BE so sánh chuỗi 'true' */
  hasPhoto?: 'true'
  /** 'helpful' xếp theo lượt hữu ích; còn lại = mới nhất trước */
  sort?: 'newest' | 'helpful'
}

// ─── GET /users/me/reviews/pending → 200 ──────────────────────────────────────

/**
 * Dòng hàng đã giao mà CHƯA đánh giá. Trả thẳng MỘT MẢNG, không bọc và không
 * phân trang. Chỉ gồm đơn ở trạng thái DELIVERED.
 */
export interface PendingReviewItem {
  /** Chính là orderItemId cần truyền vào createReview. */
  id: string
  productName: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  unitPrice: Money
  quantity: number
  order: { id: string; orderCode: string; updatedAt: string }
  /** null nếu phiên bản đã bị xoá khỏi hệ thống. */
  variant: { product: { slug: string; images: { url: string }[] } } | null
}

export type PendingReviewsResponse = PendingReviewItem[]

// ─── GET /users/me/reviews → 200 ──────────────────────────────────────────────

export interface MyReview {
  id: string
  rating: number
  content: string
  status: ReviewStatus
  createdAt: string
  updatedAt: string
  photos: ReviewPhoto[]
  product: { name: string; slug: string; images: { url: string }[] }
  orderItem: ReviewVariantInfo
}

export interface MyReviewsResponse {
  reviews: MyReview[]
  pagination: Pagination
}

// ─── POST /order-items/:orderItemId/review → 201 · PUT /reviews/:id → 200 ─────

/**
 * Gửi multipart/form-data, ảnh ở field `photos`, tối đa 5 (thừa thì BE cắt bớt
 * chứ không báo lỗi).
 *
 * rating: số nguyên 1..5 · content: 10..2000 ký tự sau khi trim.
 * 404 nếu orderItem không thuộc đơn đã giao của mình, 409 nếu đã đánh giá rồi.
 *
 * Đánh giá tạo ra được BE set APPROVED ngay (không chờ duyệt) dù model mặc định
 * là PENDING.
 */
export interface CreateReviewPayload {
  orderItemId: string
  rating: number
  content: string
  photos?: File[]
}

/**
 * Phải có ít nhất một trong rating/content, không thì 400.
 * Gửi `photos` sẽ THAY TOÀN BỘ ảnh cũ; không gửi thì giữ nguyên.
 * Quá 30 ngày kể từ lúc tạo thì 400 — hết hạn sửa.
 */
export interface UpdateReviewPayload {
  id: string
  rating?: number
  content?: string
  photos?: File[]
}

/** create/update trả THẲNG review, không bọc trong `{ review }`. */
export interface ReviewMutationResponse {
  id: string
  orderItemId: string
  userId: string
  productId: string
  variantId: string | null
  rating: number
  content: string
  status: ReviewStatus
  replyContent: string | null
  repliedAt: string | null
  createdAt: string
  updatedAt: string
  photos: ReviewPhoto[]
}

// ─── POST /reviews/:id/helpful → 200 ──────────────────────────────────────────

/** Bấm lại là bỏ — đây là toggle, không phải tăng dần. Trả thẳng object. */
export interface ToggleHelpfulResponse {
  /** true = vừa bấm hữu ích, false = vừa bỏ. */
  helpful: boolean
  /** Tổng lượt sau khi toggle. */
  count: number
}
