import { lazy, Suspense, useMemo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Skeleton from '@mui/material/Skeleton'
import Accordion from '@mui/material/Accordion'
import AccordionSummary from '@mui/material/AccordionSummary'
import AccordionDetails from '@mui/material/AccordionDetails'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import PageBreadcrumb from '../common/PageBreadcrumb'
import BlogToc from './BlogToc'
import BlogPostGrid from './BlogPostGrid'
import type { PostPublicDetail } from '../../services/Blog/BlogTypes'
import { buildTableOfContents, getCategoryBreadcrumbChain } from '../../services/Blog/blogHelpers'
import { formatDate, formatVND } from '../../utils/format'
import { productPath } from '../../config/routes'

// Kéo theo DOMPurify (~11KB gzip) — tách khỏi chunk chính, đúng pattern đã có ở
// Product/ProductDetailPage.tsx (RVW-022: trước đây import tĩnh ở 2 page gọi
// component này làm Vite in cảnh báo INEFFECTIVE_DYNAMIC_IMPORT và huỷ code-split).
const RichText = lazy(() => import('../common/RichText'))

interface BlogArticleProps {
  post: PostPublicDetail
}

/**
 * Thân bài blog — breadcrumb → chip danh mục → tiêu đề/meta → ảnh bìa → mục
 * lục → nội dung → FAQ → sản phẩm liên quan → bài viết liên quan. DÙNG CHUNG
 * giữa `BlogDetailPage` (công khai) và `BlogPreviewPage` (nháp) — RVW-020/
 * BUG-blog-fe-03: US-blog-02 AC1 + ADR-blog-006 mục 3 yêu cầu preview "đúng
 * bố cục trang chi tiết công khai". Chỉ nhận `post`; SEO head/JSON-LD/tăng
 * view là việc CỦA TRANG GỌI, không phải của component này (preview không có
 * cả hai thứ đó).
 */
export default function BlogArticle({ post }: BlogArticleProps) {
  const category = post.category
  const { toc, html: contentHtml } = useMemo(() => buildTableOfContents(post.contentHtml), [post.contentHtml])

  const breadcrumbItems = [
    { label: 'Trang chủ', to: '/' },
    { label: 'Tin tức', to: '/tin-tuc' },
    ...getCategoryBreadcrumbChain(category).map((c) => ({
      label: c.name,
      to: c.isActive ? `/tin-tuc/danh-muc/${c.slug}` : undefined,
    })),
    { label: post.title },
  ]

  return (
    <>
      <PageBreadcrumb items={breadcrumbItems} />

      <Box sx={{ maxWidth: 760, mx: 'auto' }}>
        {category &&
          (category.isActive ? (
            <Chip
              component={RouterLink}
              to={`/tin-tuc/danh-muc/${category.slug}`}
              label={category.name}
              size="small"
              clickable
              sx={{ fontWeight: 700 }}
            />
          ) : (
            <Chip label={category.name} size="small" sx={{ fontWeight: 700, color: 'text.disabled' }} />
          ))}

        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mt: 2 }}>
          {post.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1.5, color: 'text.secondary', flexWrap: 'wrap' }}>
          <Typography variant="body2">{post.authorName}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <ScheduleRoundedIcon sx={{ fontSize: 18 }} />
            <Typography variant="body2">
              {post.publishedAt ? formatDate(post.publishedAt) : 'Chưa xuất bản'} · {post.readingTimeMinutes} phút đọc
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <VisibilityRoundedIcon sx={{ fontSize: 18 }} />
            <Typography variant="body2">{post.viewCount} lượt xem</Typography>
          </Box>
        </Box>

        {post.coverImageUrl && (
          <Box
            component="img"
            src={post.coverImageUrl}
            alt={post.title}
            sx={{
              width: '100%',
              mt: 3,
              borderRadius: 3,
              aspectRatio: { xs: '16 / 10', sm: '21 / 9' },
              objectFit: 'cover',
              display: 'block',
            }}
          />
        )}

        <BlogToc items={toc} />

        <Box sx={{ mt: 3 }}>
          <Suspense fallback={<Skeleton height={240} />}>
            <RichText html={contentHtml} />
          </Suspense>
        </Box>

        {post.faqs.length > 0 && (
          <Box sx={{ mt: 5 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
              Câu hỏi thường gặp
            </Typography>
            {post.faqs.map((faq) => (
              <Accordion
                key={faq.id}
                disableGutters
                elevation={0}
                sx={{ border: '1px solid', borderColor: 'divider', mb: 1, '&:before': { display: 'none' } }}
              >
                <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                  <Typography sx={{ fontWeight: 700 }}>{faq.question}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>{faq.answer}</Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        )}

        {post.relatedProducts.length > 0 && (
          <Box sx={{ mt: 5 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
              Sản phẩm liên quan
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
                gap: 2,
              }}
            >
              {post.relatedProducts.map((product) => (
                <Box
                  key={product.id}
                  component={RouterLink}
                  to={productPath(product.slug)}
                  sx={{
                    display: 'block',
                    textDecoration: 'none',
                    color: 'inherit',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    overflow: 'hidden',
                    bgcolor: '#fff',
                  }}
                >
                  <Box sx={{ aspectRatio: '1 / 1', bgcolor: 'grey.100' }}>
                    {product.imageUrl && (
                      <Box
                        component="img"
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    )}
                  </Box>
                  <Box sx={{ p: 1.5 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        minHeight: 40,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {product.name}
                    </Typography>
                    {product.salePrice && (
                      <Typography sx={{ fontWeight: 800, color: 'error.main', mt: 0.5 }}>
                        {formatVND(product.salePrice)}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}
      </Box>

      {post.relatedPosts.length > 0 && (
        <Box sx={{ mt: 8, maxWidth: 1040, mx: 'auto' }}>
          <Divider sx={{ mb: 4 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 2.5 }}>
            Bài viết liên quan
          </Typography>
          <BlogPostGrid posts={post.relatedPosts} />
        </Box>
      )}
    </>
  )
}
