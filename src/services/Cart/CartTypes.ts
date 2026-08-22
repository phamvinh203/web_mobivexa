/**
 * Types cho 5 endpoint trong be_mobivexa/src/routes/cart.route.ts.
 * Router có `router.use(authenticate)` — tất cả đều cần đăng nhập.
 */
import type { MessageResponse } from '../Auth/AuthTypes'
import type { Money } from '../Product/ProductTypes'

/** Phiên bản kèm trong giỏ — chỉ những field cần để render dòng giỏ hàng. */
export interface CartItemVariant {
  id: string
  productId: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  /** CẨN THẬN: BE lưu CHUỖI RỖNG (không phải null) khi phiên bản không có ảnh
   *  riêng — dùng `||` khi fallback sang ảnh bìa sản phẩm, `??` sẽ hụt. */
  imageUrl: string | null
  originalPrice: Money
  salePrice: Money
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  product: {
    id: string
    name: string
    slug: string
    /** Chỉ ảnh bìa (BE `take: 1`), rỗng nếu sản phẩm chưa có ảnh. */
    images: { url: string }[]
  }
}

export interface CartItem {
  id: string
  cartId: string
  variantId: string
  quantity: number
  createdAt: string
  updatedAt: string
  variant: CartItemVariant
}

/** Giỏ đầy đủ — CHỈ endpoint GET /cart trả về shape này. */
export interface Cart {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
  /** Sắp theo createdAt tăng dần. */
  items: CartItem[]
}

// ─── GET /cart → 200 ──────────────────────────────────────────────────────────

/** Giỏ được upsert nên user mới cũng có giỏ rỗng chứ không phải 404. */
export interface GetCartResponse {
  cart: Cart
}

// ─── Mutations → 200/201 ──────────────────────────────────────────────────────

/**
 * CẨN THẬN: add/update/remove trả về `cart` là bản TÓM TẮT, không phải Cart đầy
 * đủ như GET — BE cố ý trả lean để FE cập nhật badge mà không phải join 4 cấp.
 * Muốn danh sách mới thì invalidate và gọi lại getCart().
 */
export interface CartSummary {
  cartId: string
  itemCount: number
}

export interface CartMutationResponse extends MessageResponse {
  cart: CartSummary
}

/** DELETE /cart (xoá sạch) chỉ trả message, không kèm cart. */
export type ClearCartResponse = MessageResponse

// ─── Payload ──────────────────────────────────────────────────────────────────

/**
 * quantity: số nguyên 1..100 (checkQuantity).
 * Thêm variant đã có sẵn trong giỏ thì BE CỘNG DỒN số lượng chứ không ghi đè.
 * 404 nếu phiên bản không tồn tại/ngừng bán, 400 nếu vượt tồn kho.
 */
export interface AddCartItemPayload {
  variantId: string
  quantity: number
}

export interface UpdateCartItemPayload {
  itemId: string
  /** Số nguyên 1..100. Đây là GÁN ĐÈ, không cộng dồn như khi thêm. */
  quantity: number
}
