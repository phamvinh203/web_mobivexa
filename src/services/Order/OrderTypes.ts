/**
 * Types cho 4 endpoint KHÁCH HÀNG trong be_mobivexa/src/routes/order.route.ts
 *
 * Nhánh admin (/api/admin/orders: list, detail, đổi trạng thái, đổi thanh toán)
 * cố tình không khai — FE này là storefront.
 */
import type { MessageResponse } from '../Auth/AuthTypes'
import type { Money, Pagination } from '../Product/ProductTypes'

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED'
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED'
export type PaymentMethod = 'COD' | 'BANK_TRANSFER'

/**
 * Dòng hàng là SNAPSHOT lúc đặt: tên, SKU, giá được sao chép chứ không join
 * sang sản phẩm — sửa giá sau đó không làm đổi đơn cũ.
 * variantId có thể null nếu phiên bản đã bị xoá (onDelete: SetNull).
 */
/**
 * Ảnh của phiên bản đã mua, BE join kèm trong ORDER_INCLUDE. Null khi phiên bản
 * đã bị xoá (onDelete: SetNull) — phần snapshot bên dưới vẫn còn nguyên.
 *
 * `imageUrl` có thể là CHUỖI RỖNG chứ không phải null khi phiên bản không có
 * ảnh riêng; dùng getVariantImageUrl() để rơi về ảnh bìa sản phẩm cho đúng.
 */
export interface OrderItemVariantImage {
  imageUrl: string | null
  product: { images: { url: string }[] }
}

export interface OrderItem {
  id: string
  orderId: string
  variantId: string | null
  variant: OrderItemVariantImage | null
  productName: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  unitPrice: Money
  quantity: number
  subtotal: Money
}

/** Địa chỉ giao hàng cũng là snapshot — không phải FK sang bảng addresses. */
export interface Order {
  id: string
  orderCode: string
  userId: string
  shippingName: string
  shippingPhone: string
  shippingProvince: string
  shippingDistrict: string
  shippingWard: string
  shippingDetail: string
  subtotal: Money
  /** BE hiện luôn đặt 0 — chưa có logic tính phí vận chuyển. */
  shippingFee: Money
  /** 0 nếu đơn không dùng mã. BE kẹp discount <= subtotal nên total không âm. */
  discount: Money
  /** Mã giảm giá đã áp, snapshot lúc đặt — null nếu không dùng mã. */
  couponCode: string | null
  total: Money
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  note: string | null
  cancelReason: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

// ─── POST /orders → 201 ───────────────────────────────────────────────────────

export interface CreateOrderItemInput {
  variantId: string
  /** Số nguyên ≥ 1 */
  quantity: number
}

/**
 * BỎ TRỐNG `items` thì BE lấy toàn bộ giỏ hàng VÀ XOÁ SẠCH GIỎ sau khi đặt.
 * Truyền `items` thì chỉ đặt đúng những dòng đó và GIỮ NGUYÊN giỏ.
 *
 * Tồn kho bị trừ atomic trong transaction — hết hàng giữa chừng thì cả đơn
 * rollback với 400 kèm SKU thiếu hàng.
 */
export interface CreateOrderPayload {
  /** Phải là địa chỉ của chính mình, không thì 404. */
  addressId: string
  /** Mặc định 'COD'. */
  paymentMethod?: PaymentMethod
  note?: string
  /**
   * Không phân biệt hoa thường. BE kiểm lại mã lần nữa lúc đặt và ném 400 kèm lý
   * do nếu mã hết hạn/hết lượt trong lúc khách còn đang ở trang thanh toán — số
   * giảm mà /coupons/preview trả về là ước tính, không phải lời hứa.
   */
  couponCode?: string
  items?: CreateOrderItemInput[]
}

export interface OrderMutationResponse extends MessageResponse {
  order: Order
}

// ─── GET /orders → 200 ────────────────────────────────────────────────────────

/** limit mặc định 10, tối đa 50. Sắp mới nhất trước. */
export interface OrderListQuery {
  page?: number
  limit?: number
  status?: OrderStatus
}

export interface OrderListResponse {
  orders: Order[]
  pagination: Pagination
}

// ─── GET /orders/:id → 200 ────────────────────────────────────────────────────

/** 404 nếu đơn không tồn tại HOẶC không phải của mình. */
export interface OrderDetailResponse {
  order: Order
}

// ─── PATCH /orders/:id/cancel → 200 ───────────────────────────────────────────

/**
 * Chỉ huỷ được khi đang PENDING / CONFIRMED / SHIPPING — DELIVERED và
 * CANCELLED thì 400. Huỷ xong BE hoàn lại tồn kho cho từng dòng hàng.
 */
export interface CancelOrderPayload {
  id: string
  /** Bỏ trống thì BE ghi 'Khách hàng hủy đơn'. */
  reason?: string
}
