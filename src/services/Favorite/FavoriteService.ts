/**
 * Favorite API — map 1-1 với be_mobivexa/src/routes/favorite.route.ts
 *
 *   getFavorites     GET    /favorites                  200
 *   getFavoriteIds   GET    /favorites/ids              200
 *   addFavorite      POST   /favorites                  201 (mới) | 200 (đã có)
 *   removeFavorite   DELETE /favorites/:productId       200
 *
 * Tất cả đều cần đăng nhập.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  FavoriteIdsResponse,
  FavoriteListQuery,
  FavoriteListResponse,
  FavoriteMutationResponse,
} from './FavoriteTypes'

export const favoriteKeys = {
  /** Tiền tố mọi trang danh sách — invalidate được riêng, không đụng tới ids. */
  lists: ['favorites', 'list'] as const,
  list: (query: FavoriteListQuery) => ['favorites', 'list', query] as const,
  ids: ['favorites', 'ids'] as const,
}

export async function getFavorites(query: FavoriteListQuery): Promise<FavoriteListResponse> {
  const { data } = await axiosInstance.get<FavoriteListResponse>('/favorites', { params: query })
  return data
}

export async function getFavoriteIds(): Promise<FavoriteIdsResponse> {
  const { data } = await axiosInstance.get<FavoriteIdsResponse>('/favorites/ids')
  return data
}

/** 404 nếu sản phẩm không tồn tại hoặc đã ngừng bán. Thích lại món đã thích: 200, không lỗi. */
export async function addFavorite(productId: string): Promise<FavoriteMutationResponse> {
  const { data } = await axiosInstance.post<FavoriteMutationResponse>('/favorites', { productId })
  return data
}

/** Idempotent — bỏ thích món chưa từng thích vẫn trả 200. */
export async function removeFavorite(productId: string): Promise<FavoriteMutationResponse> {
  const { data } = await axiosInstance.delete<FavoriteMutationResponse>(`/favorites/${productId}`)
  return data
}
