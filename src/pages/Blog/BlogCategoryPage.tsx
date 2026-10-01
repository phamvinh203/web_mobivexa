import { Link as RouterLink, useParams } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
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

/** `/tin-tuc/danh-muc/:categorySlug` — FR-blog-032. Danh mục tắt (`isActive=false`) → 404 (E-blog-013). */
export default function BlogCategoryPage() {
  const { categorySlug = '' } = useParams<{ categorySlug: string }>()
  const [page, handlePageChange] = usePageParam()

  const { data, isPending, isError, error, refetch } = useBlogPosts({
    page,
    limit: PAGE_SIZE,
    category: categorySlug,
  })

  if (isError && getApiErrorStatus(error) === 404) return <BlogNotFound noun="danh mục" />

  const category = data?.category
  const posts = data?.posts ?? []
  const pagination = data?.pagination

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead
        title={category ? `${category.name} | Tin tức Mobivexa` : 'Tin tức Mobivexa'}
        description={category?.description ?? undefined}
        canonical={getPagedCanonical(page)}
      />

      <PageBreadcrumb
        items={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Tin tức', to: '/tin-tuc' },
          ...(category?.parent
            ? [{ label: category.parent.name, to: category.parent.isActive ? `/tin-tuc/danh-muc/${category.parent.slug}` : undefined }]
            : []),
          { label: category?.name ?? categorySlug },
        ]}
      />

      {isPending ? (
        <Skeleton width="40%" height={40} sx={{ mb: 3 }} />
      ) : (
        <Typography variant="h4" sx={{ fontWeight: 800, mb: category?.children.length ? 2 : 3 }}>
          {category?.name}
        </Typography>
      )}

      {category && category.children.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
          {category.children.map((child) => (
            <Chip
              key={child.slug}
              component={RouterLink}
              to={`/tin-tuc/danh-muc/${child.slug}`}
              label={child.name}
              clickable
              variant="outlined"
            />
          ))}
        </Box>
      )}

      <BlogPostGrid
        posts={posts}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        skeletonCount={PAGE_SIZE}
        emptyTitle="Chưa có bài viết trong danh mục này"
        emptyDescription="Hãy quay lại sau, chúng tôi sẽ sớm cập nhật thêm nội dung mới."
      />

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={handlePageChange} />
      )}
    </Container>
  )
}
