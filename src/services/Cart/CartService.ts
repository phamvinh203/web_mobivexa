/**
 * Cart API — map 1-1 với be_mobivexa/src/routes/cart.route.ts
 *
 *   getCart         GET    /cart                 200
 *   addCartItem     POST   /cart/items           201
 *   updateCartItem  PUT    /cart/items/:itemId   200
 *   removeCartItem  DELETE /cart/items/:itemId   200
 *   clearCart       DELETE /cart                 200
 *
 * Tất cả đều cần đăng nhập. Ba mutation giữa trả về giỏ TÓM TẮT
 * ({ cartId, itemCount }) chứ không phải giỏ đầy đủ — xem CartTypes.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  GetCartResponse,
  CartMutationResponse,
  ClearCartResponse,
  AddCartItemPayload,
  UpdateCartItemPayload,
} from './CartTypes'

export const cartKeys = {
  all: ['cart'] as const,
  detail: ['cart', 'detail'] as const,
}

/** Giỏ đầy đủ kèm phiên bản, sản phẩm và ảnh bìa. User chưa có giỏ thì BE tự tạo giỏ rỗng. */
export async function getCart(): Promise<GetCartResponse> {
  const { data } = await axiosInstance.get<GetCartResponse>('/cart')
  return data
}

/** Variant đã có trong giỏ thì CỘNG DỒN. 400 nếu tổng vượt tồn kho. */
export async function addCartItem(payload: AddCartItemPayload): Promise<CartMutationResponse> {
  const { data } = await axiosInstance.post<CartMutationResponse>('/cart/items', payload)
  return data
}

/** Gán đè số lượng (không cộng dồn). 400 nếu vượt tồn kho, 404 nếu item không thuộc giỏ mình. */
export async function updateCartItem({
  itemId,
  quantity,
}: UpdateCartItemPayload): Promise<CartMutationResponse> {
  const { data } = await axiosInstance.put<CartMutationResponse>(`/cart/items/${itemId}`, { quantity })
  return data
}

export async function removeCartItem(itemId: string): Promise<CartMutationResponse> {
  const { data } = await axiosInstance.delete<CartMutationResponse>(`/cart/items/${itemId}`)
  return data
}

/** Xoá sạch giỏ. Bản thân giỏ vẫn còn, chỉ items bị xoá. */
export async function clearCart(): Promise<ClearCartResponse> {
  const { data } = await axiosInstance.delete<ClearCartResponse>('/cart')
  return data
}
