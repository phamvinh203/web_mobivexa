import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded'
import BlogPostCard from './BlogPostCard'
import EmptyState from '../common/EmptyState'
import QueryErrorAlert from '../common/QueryErrorAlert'
import type { PostCard as PostCardData } from '../../services/Blog/BlogTypes'
import { getApiErrorMessage } from '../../utils/apiError'

const GRID_SX = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
  gap: 2.5,
} as const

interface BlogPostGridProps {
  posts: PostCardData[]
  isLoading?: boolean
  isError?: boolean
  /** Lỗi gốc từ `useQuery` — có thì hiện đúng message BE trả (vd 429 "tìm quá nhanh"), không có → fallback chung (RVW-024). */
  error?: unknown
  onRetry?: () => void
  /** Số ô skeleton lúc chờ — bằng page size thì lưới không nhảy. */
  skeletonCount?: number
  emptyTitle?: string
  emptyDescription?: string
}

/** Lưới bài viết dùng chung cho danh sách/danh mục/tag/bài viết liên quan — 4 trạng thái Loading/Error/Empty/Success. */
export default function BlogPostGrid({
  posts,
  isLoading = false,
  isError = false,
  error,
  onRetry,
  skeletonCount = 6,
  emptyTitle = 'Chưa có bài viết nào',
  emptyDescription = 'Hãy quay lại sau, chúng tôi sẽ sớm cập nhật thêm nội dung mới.',
}: BlogPostGridProps) {
  if (isError) {
    return <QueryErrorAlert message={getApiErrorMessage(error, 'Không tải được danh sách bài viết.')} onRetry={onRetry} />
  }

  if (isLoading) {
    return (
      <Box sx={GRID_SX}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <Box key={i}>
            <Skeleton variant="rounded" sx={{ aspectRatio: '16 / 9', mb: 1 }} />
            <Skeleton width="90%" />
            <Skeleton width="60%" />
          </Box>
        ))}
      </Box>
    )
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        compact
        icon={ArticleRoundedIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel="Về trang chủ"
        actionTo="/"
      />
    )
  }

  // data-stagger chỉ có tác dụng khi nằm trong <Reveal>, trang khác không đổi
  return (
    <Box sx={GRID_SX} data-stagger>
      {posts.map((post) => (
        <BlogPostCard key={post.id} post={post} />
      ))}
    </Box>
  )
}
