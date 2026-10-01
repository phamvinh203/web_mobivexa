import { Link as RouterLink, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import BlogHead from '../../components/Blog/BlogHead'
import BlogJsonLd from '../../components/Blog/BlogJsonLd'
import BlogArticle from '../../components/Blog/BlogArticle'
import { useBlogPost } from '../../hooks/useBlogPost'
import { getCategoryBreadcrumbChain, type BreadcrumbEntry } from '../../services/Blog/blogHelpers'
import { getApiErrorStatus } from '../../utils/apiError'

/**
 * `/tin-tuc/:slug` — trang chi tiết công khai (FR-blog-031/035/036/043). BE trả
 * đủ dữ liệu trong 1 lần gọi `GET /blog/posts/:slug` (api-contract.md Mục 1.2/2.3).
 * Thân bài (breadcrumb → nội dung → FAQ → liên quan) nằm ở `BlogArticle` — dùng
 * chung với `BlogPreviewPage` (RVW-020/BUG-blog-fe-03); trang này chỉ lo phần
 * RIÊNG của bản công khai: SEO head, JSON-LD, loading/error state.
 */
export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isPending, isError, error, refetch } = useBlogPost(slug)
  const post = data?.post

  if (isPending) {
    return (
      <Container sx={{ py: 4 }}>
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>
          <Skeleton width="60%" height={40} />
          <Skeleton variant="rounded" sx={{ aspectRatio: '21 / 9', mt: 2 }} />
          <Skeleton sx={{ mt: 2 }} />
          <Skeleton />
          <Skeleton width="80%" />
        </Box>
      </Container>
    )
  }

  if (isError || !post) {
    // BUG-blog-fe-05: `!post` cũng đúng khi `isError` (query lỗi thì data luôn
    // undefined) — trước đây `notFound` vì vậy LUÔN true bất kể mã lỗi thật là
    // gì, nên lỗi 500 (vd DB chưa có bảng blog) cũng hiện nhầm "Không tìm thấy
    // bài viết". Chỉ coi là "không tìm thấy" khi ĐÚNG 404 (BR-blog-025: bài
    // không tồn tại/chưa công khai đều trả 404, không lộ khác biệt), hoặc khi
    // request THÀNH CÔNG nhưng vẫn không có `post` (không phải lỗi mạng/server
    // — coi như tương đương không tìm thấy). Mọi lỗi khác (500, network...) →
    // trạng thái "không tải được" kèm nút Thử lại, KHÔNG phải "không tìm thấy".
    const notFound = getApiErrorStatus(error) === 404 || (!isError && !post)

    return (
      <>
        {/* RVW-021: trang lỗi không có nội dung thật, canonical={null} tắt hẳn thay vì tự trỏ về chính nó. */}
        <BlogHead
          title={notFound ? 'Không tìm thấy bài viết | Mobivexa' : 'Không tải được bài viết | Mobivexa'}
          robots="noindex,nofollow"
          canonical={null}
        />
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            {notFound ? 'Không tìm thấy bài viết' : 'Không tải được bài viết'}
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 3 }}>
            {notFound
              ? 'Bài viết có thể đã bị gỡ hoặc đường dẫn không đúng.'
              : 'Có lỗi khi tải bài viết, vui lòng thử lại sau.'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            {!notFound && (
              <Button onClick={() => refetch()} variant="outlined" sx={{ borderRadius: 999, px: 4 }}>
                Thử lại
              </Button>
            )}
            <Button component={RouterLink} to="/tin-tuc" variant="contained" sx={{ borderRadius: 999, px: 4 }}>
              Quay lại Tin tức
            </Button>
          </Box>
        </Container>
      </>
    )
  }

  const category = post.category
  const origin = window.location.origin
  // Nguồn DUY NHẤT cho canonical: BE đã tính sẵn `post.seo.canonicalUrl`, thiếu
  // thì fallback URL sạch (KHÔNG phải window.location.href — RVW-021, tránh dính
  // query/hash). Dùng đúng biến này cho CẢ <link rel=canonical> lẫn JSON-LD @id.
  const pageUrl = post.seo.canonicalUrl ?? `${origin}/tin-tuc/${post.slug}`

  // JSON-LD BreadcrumbList: chỉ node đang LÀ liên kết mới có `url` (api-contract.md Mục 9).
  const jsonLdBreadcrumb: BreadcrumbEntry[] = [
    { name: 'Trang chủ', url: `${origin}/` },
    { name: 'Tin tức', url: `${origin}/tin-tuc` },
    ...getCategoryBreadcrumbChain(category).map((c) => ({
      name: c.name,
      ...(c.isActive && { url: `${origin}/tin-tuc/danh-muc/${c.slug}` }),
    })),
    { name: post.title },
  ]

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead
        title={post.seo.title}
        description={post.seo.description}
        keywords={post.seo.keywords}
        canonical={pageUrl}
        ogImage={post.seo.ogImage}
        ogType="article"
        publishedTime={post.publishedAt}
      />
      <BlogJsonLd post={post} breadcrumb={jsonLdBreadcrumb} pageUrl={pageUrl} />

      <BlogArticle post={post} />
    </Container>
  )
}
