import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import BlogHead from '../../components/Blog/BlogHead'
import BlogBreadcrumb from '../../components/Blog/BlogBreadcrumb'
import BlogPostGrid from '../../components/Blog/BlogPostGrid'
import PaginationBar from '../../components/common/PaginationBar'
import { useBlogPosts } from '../../hooks/useBlogPosts'
import { getApiErrorStatus } from '../../utils/apiError'

const PAGE_SIZE = 12

/** `/tin-tuc/tag/:tagSlug` — FR-blog-033. */
export default function BlogTagPage() {
  const { tagSlug = '' } = useParams<{ tagSlug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const { data, isPending, isError, error, refetch } = useBlogPosts({ page, limit: PAGE_SIZE, tag: tagSlug })

  if (isError && getApiErrorStatus(error) === 404) {
    return (
      <>
        {/* RVW-021: trang lỗi không có nội dung thật, tắt hẳn canonical thay vì tự trỏ về chính nó. */}
        <BlogHead title="Không tìm thấy tag | Mobivexa" robots="noindex,nofollow" canonical={null} />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            Không tìm thấy tag
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 3 }}>
            Tag có thể đã bị gỡ hoặc đường dẫn không đúng.
          </Typography>
          <Button component={RouterLink} to="/tin-tuc" variant="contained" sx={{ borderRadius: 999, px: 4 }}>
            Quay lại Tin tức
          </Button>
        </Container>
      </>
    )
  }

  const tag = data?.tag
  const posts = data?.posts ?? []
  const pagination = data?.pagination

  const handlePageChange = (next: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(next))
    setSearchParams(params)
  }

  // Đúng công thức canonical đã dùng ở BlogListPage: origin + pathname (ổn định
  // theo route) + `?page=N` khi N > 1 — KHÔNG dùng window.location.href (RVW-021).
  const canonical = `${window.location.origin}${window.location.pathname}${page > 1 ? `?page=${page}` : ''}`

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead title={tag ? `#${tag.name} | Tin tức Mobivexa` : 'Tin tức Mobivexa'} canonical={canonical} />

      <BlogBreadcrumb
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
