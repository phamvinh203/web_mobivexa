import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import InputBase from '@mui/material/InputBase'
import IconButton from '@mui/material/IconButton'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import BlogHead from '../../components/Blog/BlogHead'
import BlogPostGrid from '../../components/Blog/BlogPostGrid'
import BlogCategoryNav from '../../components/Blog/BlogCategoryNav'
import PaginationBar from '../../components/common/PaginationBar'
import { useBlogPosts } from '../../hooks/useBlogPosts'
import { useBlogSearch } from '../../hooks/useBlogSearch'
import axiosInstance from '../../config/axiosInstance'

const PAGE_TITLE = 'Tin tức công nghệ & khuyến mãi | Mobivexa'
const PAGE_SIZE = 12

/**
 * `/tin-tuc` — danh sách công khai (FR-blog-030) + tìm kiếm `?q=` (FR-blog-034,
 * api-contract.md Mục 9 bảng URL/SEO). Trang chủ `BlogSection.tsx` KHÔNG dùng
 * component này — xem dev-notes.md Frontend để biết cách nối API thật.
 */
export default function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const q = searchParams.get('q')?.trim() ?? ''
  const isSearch = Boolean(q)
  const [searchInput, setSearchInput] = useState(q)
  // `q` có thể đổi từ NGUỒN KHÁC ngoài gõ-rồi-submit (nút Back/Forward của trình
  // duyệt) — đồng bộ lại ô nhập theo URL mỗi khi đó, không thì ô nhập hiện từ
  // khoá cũ trong khi kết quả bên dưới đã theo `q` mới (RVW-024). "Điều chỉnh
  // state lúc render" (không phải `useEffect`) — pattern React khuyến nghị cho
  // đúng tình huống này: https://react.dev/learn/you-might-not-need-an-effect
  const [syncedQ, setSyncedQ] = useState(q)
  if (q !== syncedQ) {
    setSyncedQ(q)
    setSearchInput(q)
  }

  // Cả 2 hook luôn được gọi (rules of hooks) — chỉ 1 bên `enabled` tại 1 thời điểm.
  const listQuery = useBlogPosts({ page, limit: PAGE_SIZE }, { enabled: !isSearch })
  const searchQuery = useBlogSearch({ q, page, limit: PAGE_SIZE }, { enabled: isSearch })
  const active = isSearch ? searchQuery : listQuery

  const posts = active.data?.posts ?? []
  const pagination = active.data?.pagination

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams(searchParams)
    const trimmed = searchInput.trim()
    if (trimmed) params.set('q', trimmed)
    else params.delete('q')
    params.delete('page')
    setSearchParams(params)
  }

  const handlePageChange = (next: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(next))
    setSearchParams(params)
  }

  // Trang tìm kiếm không có 1 URL "chuẩn" cố định (đã noindex) nên không tự tính
  // canonical riêng — để BlogHead fallback `origin + pathname` (KHÔNG kèm `?q=`,
  // RVW-021). Chỉ trang danh sách thường mới tự tính kèm `?page=N`.
  const canonical = isSearch
    ? undefined
    : `${window.location.origin}${window.location.pathname}${page > 1 ? `?page=${page}` : ''}`

  return (
    <Container sx={{ py: 4 }}>
      <BlogHead
        title={isSearch ? `Tìm kiếm "${q}" | Tin tức Mobivexa` : PAGE_TITLE}
        description="Cập nhật tin công nghệ, đánh giá, thủ thuật và tư vấn chọn mua điện thoại từ Mobivexa."
        canonical={canonical}
        robots={isSearch ? 'noindex,follow' : undefined}
        rssHref={`${axiosInstance.defaults.baseURL}/blog/rss.xml`}
      />

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        {isSearch ? `Kết quả tìm kiếm cho "${q}"` : 'Tin tức & Khuyến mãi'}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3 }}>
        Cập nhật ưu đãi mới nhất, tin công nghệ và mẹo sử dụng thiết bị từ Mobivexa.
      </Typography>

      <Box component="form" onSubmit={handleSearchSubmit} sx={{ display: 'flex', mb: 3, maxWidth: 480 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            pl: 2,
            pr: 0.5,
            borderRadius: 999,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <InputBase
            fullWidth
            placeholder="Tìm bài viết..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            // BE chặn q > 100 ký tự (400) — chặn từ UI để không bấm tìm rồi nhận lỗi (RVW-024).
            inputProps={{ maxLength: 100 }}
          />
          <IconButton type="submit" size="small" aria-label="Tìm kiếm">
            <SearchRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {!isSearch && <BlogCategoryNav sx={{ mb: 3 }} />}

      <BlogPostGrid
        posts={posts}
        isLoading={active.isPending}
        isError={active.isError}
        error={active.error}
        onRetry={() => active.refetch()}
        skeletonCount={PAGE_SIZE}
        emptyTitle={isSearch ? 'Không tìm thấy bài viết phù hợp' : 'Chưa có bài viết nào'}
        emptyDescription={
          isSearch
            ? 'Thử từ khoá khác hoặc xem toàn bộ tin tức.'
            : 'Hãy quay lại sau, chúng tôi sẽ sớm cập nhật thêm nội dung mới.'
        }
      />

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={handlePageChange} />
      )}
    </Container>
  )
}
