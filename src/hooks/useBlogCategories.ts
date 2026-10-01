import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { blogKeys, getBlogCategories } from '../services/Blog/BlogService'
import { buildBlogCategoryMenu } from '../services/Blog/blogHelpers'

/**
 * Danh mục blog đang bật + cây menu đã áp quy tắc BR-blog-030 (cha tắt ẩn cả
 * nhánh con). `staleTime` dài vì danh mục ít đổi và dùng lặp lại ở nhiều trang
 * (nav, breadcrumb) — không cần refetch mỗi lần chuyển trang.
 */
export function useBlogCategories() {
  const { data, isPending } = useQuery({
    queryKey: blogKeys.categories,
    queryFn: getBlogCategories,
    staleTime: 5 * 60 * 1000,
  })

  // `data?.categories ?? []` tạo mảng rỗng MỚI mỗi render khi chưa có data — bọc
  // riêng 1 useMemo để không kéo theo useMemo của `menu` chạy lại vô ích.
  const categories = useMemo(() => data?.categories ?? [], [data])
  const menu = useMemo(() => buildBlogCategoryMenu(categories), [categories])

  return { categories, menu, isPending }
}
