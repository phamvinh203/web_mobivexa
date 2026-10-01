import { useParams } from 'react-router-dom'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Alert from '@mui/material/Alert'
import BlogHead from '../../components/Blog/BlogHead'
import BlogArticle from '../../components/Blog/BlogArticle'
import { useBlogPreview } from '../../hooks/useBlogPreview'
import { getApiErrorStatus } from '../../utils/apiError'

const PREVIEW_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Bản nháp',
  SCHEDULED: 'Đã hẹn lịch',
  PUBLISHED: 'Đã xuất bản',
  ARCHIVED: 'Đã lưu trữ',
}

/**
 * `/tin-tuc/xem-truoc/:token` — US-blog-02 (FR-blog-005, ADR-blog-006). Chỉ
 * admin/staff có link mới xem được; token sai/hết hạn → 404 (không phải 401 —
 * đúng thiết kế contract để tránh interceptor 401 đá khách về /login).
 *
 * Dùng chung `BlogArticle` với `BlogDetailPage` (RVW-020/BUG-blog-fe-03) —
 * "đúng bố cục trang chi tiết công khai" gồm cả breadcrumb/chip danh mục/FAQ/
 * sản phẩm liên quan/bài liên quan, KHÔNG phải bản rút gọn. Khác trang chi
 * tiết ở 2 điểm CỐ Ý: KHÔNG có `BlogJsonLd` (dữ liệu chưa công khai, không nên
 * lên structured data) và KHÔNG gọi `recordPostView` (contract: preview không
 * tăng `viewCount` — xem `useBlogPreview`, khác hẳn `useBlogPost`).
 *
 * `<meta name="referrer" content="no-referrer">` PHẢI có mặt ngay từ LẦN RENDER
 * ĐẦU (QA-A-005) — đặt ở top-level JSX, không đợi `isPending`, để không có
 * khoảng trống nào trước khi ảnh Cloudinary bắt đầu tải.
 */
export default function BlogPreviewPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isPending, isError, error, refetch } = useBlogPreview(token)
  const post = data?.post
  // BUG-blog-fe-05 (rà cùng kiểu lỗi ở BlogDetailPage): token sai/hết hạn LUÔN
  // 404 theo contract (ADR-blog-006) — chỉ đúng trường hợp đó mới hiện thông
  // báo "hết hạn". Lỗi khác (500, network...) phải hiện trạng thái tải lỗi
  // kèm nút Thử lại, không đánh đồng với token hỏng.
  const tokenInvalid = isError && getApiErrorStatus(error) === 404

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead
        title={post ? `[Xem trước] ${post.title}` : 'Xem trước bài viết | Mobivexa'}
        robots="noindex,nofollow"
        // RVW-021: URL trang preview có TOKEN ngay trong path (không phải query/hash)
        // — không có "bản sạch" nào để fallback, nên tắt hẳn canonical/og:url thay vì
        // để lộ token lên <head>.
        canonical={null}
      />
      <meta name="referrer" content="no-referrer" />

      <Alert severity="warning" sx={{ mb: 3, maxWidth: 760, mx: 'auto' }}>
        Bản xem trước — chưa công khai
        {data?.preview && ` (${PREVIEW_STATUS_LABEL[data.preview.status] ?? data.preview.status})`}
      </Alert>

      {isPending && (
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>
          <Skeleton width="60%" height={40} />
          <Skeleton variant="rounded" sx={{ aspectRatio: '21 / 9', mt: 2 }} />
        </Box>
      )}

      {isError && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: tokenInvalid ? 0 : 2 }}>
            {tokenInvalid ? 'Liên kết xem trước không hợp lệ hoặc đã hết hạn' : 'Không tải được bản xem trước'}
          </Typography>
          {!tokenInvalid && (
            <Button onClick={() => refetch()} variant="outlined" sx={{ mt: 2, borderRadius: 999, px: 4 }}>
              Thử lại
            </Button>
          )}
        </Box>
      )}

      {post && <BlogArticle post={post} />}
    </Container>
  )
}
