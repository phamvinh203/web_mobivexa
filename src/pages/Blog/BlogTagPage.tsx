import { useParams } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Skeleton from '@mui/material/Skeleton'
import BlogHead from '../../components/Blog/BlogHead'
import PageBreadcrumb from '../../components/common/PageBreadcrumb'
import BlogNotFound from '../../components/Blog/BlogNotFound'
import BlogPostGrid from '../../components/Blog/BlogPostGrid'
import PaginationBar from '../../components/common/PaginationBar'
import { useBlogPosts } from '../../hooks/useBlogPosts'
import { usePageParam } from '../../hooks/usePageParam'
import { getPagedCanonical } from '../../services/Blog/blogHelpers'
import { getApiErrorStatus } from '../../utils/apiError'

const PAGE_SIZE = 12

/** `/tin-tuc/tag/:tagSlug` — FR-blog-033. */
export default function BlogTagPage() {
  const { tagSlug = '' } = useParams<{ tagSlug: string }>()
  const [page, handlePageChange] = usePageParam()

  const { data, isPending, isError, error, refetch } = useBlogPosts({ page, limit: PAGE_SIZE, tag: tagSlug })

  if (isError && getApiErrorStatus(error) === 404) return <BlogNotFound noun="tag" />

  const tag = data?.tag
  const posts = data?.posts ?? []
  const pagination = data?.pagination

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead
        title={tag ? `#${tag.name} | Tin tức Mobivexa` : 'Tin tức Mobivexa'}
        canonical={getPagedCanonical(page)}
      />

      <PageBreadcrumb
        items={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Tin tức', to: '/tin-tuc' },
          { label: tag ? `#${tag.name}` : tagSlug },
        ]}
      />

      {isPending ? (
        <Skeleton width="40%" height={40} sx={{ mb: 3 }} />
      ) : (
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
          #{tag?.name}
        </Typography>
      )}

      <BlogPostGrid
        posts={posts}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        skeletonCount={PAGE_SIZE}
        emptyTitle="Chưa có bài viết gắn tag này"
        emptyDescription="Hãy quay lại sau, chúng tôi sẽ sớm cập nhật thêm nội dung mới."
      />

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={handlePageChange} />
      )}
    </Container>
  )
}
