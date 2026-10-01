import { useQuery } from '@tanstack/react-query'
import { getTags, tagKeys } from '../services/Tag/TagService'
import type { TagWithCount } from '../services/Tag/TagTypes'

interface UseTagsResult {
  tags: TagWithCount[]
  isPending: boolean
}

/** Tag kèm số sản phẩm. Trang chủ và bộ lọc trang danh sách dùng chung một queryKey nên chỉ tốn MỘT request. */
export function useTags(): UseTagsResult {
  const { data, isPending } = useQuery({ queryKey: tagKeys.list, queryFn: getTags })

  return { tags: data?.tags ?? [], isPending }
}
