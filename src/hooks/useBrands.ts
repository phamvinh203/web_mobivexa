import { useQuery } from '@tanstack/react-query'
import { brandKeys, getBrands } from '../services/Brand/BrandService'
import type { Brand } from '../services/Brand/BrandTypes'

interface UseBrandsResult {
  brands: Brand[]
  isPending: boolean
  /** Phải trả ra: hỏng mà chỉ thấy mảng rỗng thì UI hiện "cửa hàng không có
   *  thương hiệu nào" — sai và im lặng. */
  isError: boolean
}

/**
 * Thương hiệu đang bật, đã sắp A→Z từ BE. Dùng chung queryKey với bộ lọc của
 * trang danh sách nên hàng brand ở trang chủ và bộ lọc chỉ tốn MỘT request.
 */
export function useBrands(): UseBrandsResult {
  const { data, isPending, isError } = useQuery({ queryKey: brandKeys.list, queryFn: getBrands })

  return { brands: data?.brands ?? [], isPending, isError }
}
