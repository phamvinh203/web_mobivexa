import Box from '@mui/material/Box'
import SectionHeading from './SectionHeading'
import BlogPostGrid from '../Blog/BlogPostGrid'
import { useBlogPosts } from '../../hooks/useBlogPosts'

const POST_COUNT = 3

export default function BlogSection() {
  const { data, isPending, isError, error, refetch } = useBlogPosts({ limit: POST_COUNT })
  const posts = data?.posts ?? []

  // Chưa có bài công khai thì ẩn hẳn section như các mục sản phẩm — đừng để
  // tiêu đề trơ ra giữa trang chủ. Lỗi thì PHẢI hiện alert kèm nút thử lại.
  if (!isPending && !isError && posts.length === 0) return null

  return (
    <Box component="section" sx={{ py: 4 }}>
      <SectionHeading eyebrow="Tin tức" title="Tin mới từ Mobivexa" viewAllTo="/tin-tuc" />
      <BlogPostGrid
        posts={posts}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        skeletonCount={POST_COUNT}
      />
    </Box>
  )
}
