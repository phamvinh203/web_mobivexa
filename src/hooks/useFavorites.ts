import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  addFavorite,
  favoriteKeys,
  getFavoriteIds,
  removeFavorite,
} from '../services/Favorite/FavoriteService'
import type { FavoriteIdsResponse } from '../services/Favorite/FavoriteTypes'
import { useAuth } from '../context/AuthContext'
import { useRequireAuth } from './useRequireAuth'
import { toastApiError } from '../utils/apiError'

/**
 * `select` phải nằm ở module scope: arrow viết inline đổi identity mỗi lần
 * render nên TanStack chạy lại transform và trả Set mới — đúng thứ ta muốn
 * tránh, vì FavoriteButton có một cái trên MỖI card trong lưới.
 */
const selectIdSet = (data: FavoriteIdsResponse) => new Set(data.productIds)
const selectCount = (data: FavoriteIdsResponse) => data.productIds.length

/** Tham chiếu cố định cho khách chưa đăng nhập — `new Set()` mỗi render thì vô nghĩa. */
const EMPTY_IDS: ReadonlySet<string> = new Set()

/**
 * Tập id sản phẩm đã thích, để mọi card tự biết tô trái tim đặc hay rỗng.
 *
 * Một request cho TOÀN BỘ danh sách thay vì hỏi từng sản phẩm — BE cố ý không
 * phân trang endpoint này. Khách chưa đăng nhập thì không gọi: đằng nào cũng
 * 401 rồi bị interceptor đá về /login.
 */
export function useFavoriteIds(): ReadonlySet<string> {
  const { isAuthenticated } = useAuth()

  const { data } = useQuery({
    queryKey: favoriteKeys.ids,
    queryFn: getFavoriteIds,
    enabled: isAuthenticated,
    select: selectIdSet,
  })

  return data ?? EMPTY_IDS
}

/** Chỉ số đếm cho badge trên Header — khỏi dựng cả Set rồi chỉ đọc `.size`. */
export function useFavoriteCount(): number {
  const { isAuthenticated } = useAuth()

  const { data } = useQuery({
    queryKey: favoriteKeys.ids,
    queryFn: getFavoriteIds,
    enabled: isAuthenticated,
    select: selectCount,
  })

  return data ?? 0
}

interface ToggleFavoriteVars {
  productId: string
  /** Trạng thái ĐANG có; hook sẽ lật sang chiều ngược lại. */
  isFavorite: boolean
}

/** Ghi thẳng một id vào cache ids — dùng cho cả bản lạc quan lẫn bản chốt của BE. */
function writeFavoriteId(
  ids: FavoriteIdsResponse | undefined,
  productId: string,
  favorited: boolean,
): FavoriteIdsResponse {
  const current = ids?.productIds ?? []
  if (!favorited) return { productIds: current.filter((id) => id !== productId) }
  return current.includes(productId) ? { productIds: current } : { productIds: [...current, productId] }
}

/**
 * Bấm tim ở card, trang chi tiết và trang "Yêu thích" đều đi qua đây.
 *
 * Cập nhật lạc quan vào cache ids để trái tim đổi ngay lúc bấm — chờ round-trip
 * mới đổi màu thì cảm giác như nút bị kẹt. Hỏng thì rollback về snapshot cũ.
 */
export function useToggleFavorite() {
  const requireAuth = useRequireAuth()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ productId, isFavorite }: ToggleFavoriteVars) =>
      isFavorite ? removeFavorite(productId) : addFavorite(productId),

    onMutate: async ({ productId, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: favoriteKeys.ids })
      const previous = queryClient.getQueryData<FavoriteIdsResponse>(favoriteKeys.ids)

      queryClient.setQueryData<FavoriteIdsResponse>(favoriteKeys.ids, (old) =>
        writeFavoriteId(old, productId, !isFavorite),
      )

      return { previous }
    },

    onError: (err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(favoriteKeys.ids, context.previous)
      // 404 khi sản phẩm vừa bị ngừng bán
      toastApiError(err, 'Không cập nhật được danh sách yêu thích')
    },

    onSuccess: (result, { productId }) => {
      // Chốt lại bằng `favorited` của BE thay vì tin cờ ta tự lật: hai tab cùng
      // bấm thì bản của server mới là bản đúng. Rẻ hơn invalidate ids — nút tim
      // có mặt trên mọi trang nên query đó LUÔN active, invalidate là chắc chắn
      // tốn thêm một GET toàn bộ danh sách cho mỗi cú bấm.
      queryClient.setQueryData<FavoriteIdsResponse>(favoriteKeys.ids, (old) =>
        writeFavoriteId(old, productId, result.favorited),
      )
      toast.success(result.message)
    },

    // Chỉ nhánh danh sách: trang "Yêu thích" đang mở cần thêm/bớt dòng và đổi
    // tổng số trang, thứ mà cache ids không suy ra được.
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoriteKeys.lists }),
  })

  const toggleFavorite = (productId: string, isFavorite: boolean) => {
    if (!requireAuth('Vui lòng đăng nhập để lưu sản phẩm yêu thích')) return
    mutation.mutate({ productId, isFavorite })
  }

  return { toggleFavorite, isPending: mutation.isPending }
}
