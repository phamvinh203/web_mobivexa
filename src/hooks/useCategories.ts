import { useQuery } from '@tanstack/react-query'
import { categoryKeys, getCategories } from '../services/Category/CategoryService'
import type { Category } from '../services/Category/CategoryTypes'

interface UseCategoriesResult {
  categories: Category[]
  isPending: boolean
}

/**
 * Danh mục dùng ở 4 chỗ điều hướng (Header, CategoryQuickLinks, bộ lọc sản phẩm,
 * Footer). Gom vào một hook để việc chỉnh staleTime / sắp xếp / lọc chỉ phải sửa
 * một nơi — trước đây mỗi chỗ tự viết useQuery và Footer thì bị bỏ quên.
 *
 * Cùng queryKey nên 4 chỗ dùng chung một request.
 */
export function useCategories({ enabled = true } = {}): UseCategoriesResult {
  const { data, isPending } = useQuery({
    queryKey: categoryKeys.list,
    queryFn: getCategories,
    enabled,
  })

  return { categories: data?.categories ?? [], isPending }
}
