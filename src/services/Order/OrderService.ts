/**
 * Order API — phần khách hàng của be_mobivexa/src/routes/order.route.ts
 *
 *   createOrder   POST  /orders             201
 *   getMyOrders   GET   /orders             200
 *   getMyOrder    GET   /orders/:id         200
 *   cancelOrder   PATCH /orders/:id/cancel  200
 *
 * Nhánh admin (/api/admin/orders) cố tình không khai — FE này là storefront.
 * Tất cả đều cần đăng nhập; quyền sở hữu đơn được BE kiểm bằng userId.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  CreateOrderPayload,
  OrderMutationResponse,
  OrderListQuery,
  OrderListResponse,
  OrderDetailResponse,
  CancelOrderPayload,
} from './OrderTypes'

export const orderKeys = {
  all: ['orders'] as const,
  /** Tiền tố của mọi trang danh sách — invalidate nó không đụng tới detail. */
  lists: ['orders', 'list'] as const,
  list: (query: OrderListQuery = {}) => ['orders', 'list', query] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
}

/**
 * Đặt hàng. Bỏ trống `items` = đặt cả giỏ và BE xoá sạch giỏ sau đó — nhớ
 * invalidate cartKeys. 404 nếu addressId không phải của mình, 400 nếu có sản
 * phẩm ngừng bán hoặc không đủ tồn kho.
 */
export async function createOrder(payload: CreateOrderPayload): Promise<OrderMutationResponse> {
  const { data } = await axiosInstance.post<OrderMutationResponse>('/orders', payload)
  return data
}

/** Đơn của chính mình, mới nhất trước. Lọc theo status nếu cần. */
export async function getMyOrders(query: OrderListQuery = {}): Promise<OrderListResponse> {
  const { data } = await axiosInstance.get<OrderListResponse>('/orders', { params: query })
  return data
}

/** 404 nếu không tồn tại hoặc không phải đơn của mình. */
export async function getMyOrder(id: string): Promise<OrderDetailResponse> {
  const { data } = await axiosInstance.get<OrderDetailResponse>(`/orders/${id}`)
  return data
}

/** 400 nếu đơn đã giao hoặc đã huỷ. Thành công thì tồn kho được hoàn lại. */
export async function cancelOrder({ id, reason }: CancelOrderPayload): Promise<OrderMutationResponse> {
  const { data } = await axiosInstance.patch<OrderMutationResponse>(`/orders/${id}/cancel`, { reason })
  return data
}
