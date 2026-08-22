import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { addCartItem, cartKeys, getCart } from '../services/Cart/CartService'
import type { CartItem } from '../services/Cart/CartTypes'
import { useAuth } from '../context/AuthContext'
import { useRequireAuth } from './useRequireAuth'
import { toastApiError } from '../utils/apiError'

interface UseCartResult {
  items: CartItem[]
  /** Số DÒNG trong giỏ, không phải tổng số lượng. */
  itemCount: number
  /** Đã ép về number — salePrice từ BE là chuỗi (Prisma Decimal). */
  subtotal: number
  isPending: boolean
  isError: boolean
  refetch: () => void
}

/**
 * Giỏ hàng nằm ở server và gắn với tài khoản, nên khách chưa đăng nhập thì
 * KHÔNG gọi API — gọi sẽ ăn 401, interceptor thử refresh rồi đá về /login.
 */
export function useCart(): UseCartResult {
  const { isAuthenticated } = useAuth()

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: cartKeys.detail,
    queryFn: getCart,
    enabled: isAuthenticated,
  })

  const items = data?.cart.items ?? []

  return {
    items,
    itemCount: items.length,
    subtotal: items.reduce((sum, item) => sum + Number(item.variant.salePrice) * item.quantity, 0),
    // enabled:false thì TanStack vẫn báo isPending — với khách vãng lai đó là
    // "không có gì để chờ", không phải đang tải.
    isPending: isAuthenticated && isPending,
    isError,
    refetch,
  }
}

/**
 * Thêm vào giỏ dùng chung cho card sản phẩm và trang chi tiết.
 * Khách chưa đăng nhập được đưa sang /login kèm đường quay lại, thay vì để
 * request ăn 401 rồi bị đá đi mà không hiểu vì sao.
 */
export function useAddToCart() {
  const requireAuth = useRequireAuth()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: addCartItem,
    onSuccess: (result) => {
      toast.success(result.message)
      // TRẢ VỀ promise: mutateAsync sẽ đợi giỏ được nạp lại xong mới resolve.
      // Không đợi thì "Mua ngay" điều hướng sang /thanh-toan lúc cache còn rỗng
      // và bị guard giỏ-rỗng đá ngược về /gio-hang.
      return queryClient.invalidateQueries({ queryKey: cartKeys.all })
    },
    // 404 sản phẩm ngừng bán, 400 vượt tồn kho
    onError: (err) => toastApiError(err, 'Không thêm được vào giỏ hàng'),
  })

  /**
   * Trả về true nếu đã thêm được — "Mua ngay" cần biết để chỉ sang trang thanh
   * toán khi hàng thực sự nằm trong giỏ.
   */
  const addToCart = async (variantId: string, quantity = 1): Promise<boolean> => {
    if (!requireAuth('Vui lòng đăng nhập để thêm vào giỏ hàng')) return false
    try {
      await mutation.mutateAsync({ variantId, quantity })
      return true
    } catch {
      return false // onError đã hiện toast
    }
  }

  return { addToCart, isPending: mutation.isPending }
}
