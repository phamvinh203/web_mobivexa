import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Select from '@mui/material/Select'
import type { SelectChangeEvent } from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Skeleton from '@mui/material/Skeleton'
import ReviewSummary from './ReviewSummary'
import ReviewCard from './ReviewCard'
import QueryErrorAlert from '../common/QueryErrorAlert'
import PaginationBar from '../common/PaginationBar'
import {
  getProductReviewSummary,
  getProductReviews,
  reviewKeys,
  toggleReviewHelpful,
} from '../../services/Review/ReviewService'
import type { ReviewListQuery } from '../../services/Review/ReviewTypes'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { toastApiError } from '../../utils/apiError'

const PAGE_SIZE = 5

export default function ProductReviews({ slug }: { slug: string }) {
  const queryClient = useQueryClient()
  const requireAuth = useRequireAuth()
  const [rating, setRating] = useState<number | null>(null)
  const [hasPhoto, setHasPhoto] = useState(false)
  const [sort, setSort] = useState<'newest' | 'helpful'>('newest')
  const [page, setPage] = useState(1)

  const query: ReviewListQuery = {
    page,
    limit: PAGE_SIZE,
    sort,
    ...(rating && { rating }),
    ...(hasPhoto && { hasPhoto: 'true' as const }),
  }

  const summaryQuery = useQuery({
    queryKey: reviewKeys.productSummary(slug),
    queryFn: () => getProductReviewSummary(slug),
  })

  const listQuery = useQuery({
    queryKey: reviewKeys.product(slug, query),
    queryFn: () => getProductReviews(slug, query),
    placeholderData: keepPreviousData,
  })

  const helpfulMutation = useMutation({
    mutationFn: toggleReviewHelpful,
    // Chỉ load lại DANH SÁCH: lượt hữu ích không đổi điểm trung bình, phân bố
    // sao hay số ảnh, nên đừng đụng tới summary (và tới pending/mine).
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewKeys.productLists(slug) }),
    onError: (err) => toastApiError(err, 'Không ghi nhận được lượt hữu ích'),
  })

  const handleHelpful = (id: string) => {
    if (!requireAuth('Vui lòng đăng nhập để đánh giá là hữu ích')) return
    helpfulMutation.mutate(id)
  }

  // Bộ lọc để ở state chứ không đẩy lên URL như trang danh sách sản phẩm: chúng
  // nằm trong một tab mà chỉ số tab cũng là state, nên link mang bộ lọc sẽ khôi
  // phục filter vào một panel đang ẩn.
  // Đổi bộ lọc thì về trang 1, không thì dễ rơi vào trang trống
  const applyFilter = (fn: () => void) => {
    fn()
    setPage(1)
  }

  if (summaryQuery.isPending) {
    return (
      <Box sx={{ py: 3 }}>
        <Skeleton variant="rounded" height={160} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={120} />
      </Box>
    )
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <Box sx={{ py: 3 }}>
        <QueryErrorAlert message="Không tải được đánh giá." onRetry={() => summaryQuery.refetch()} />
      </Box>
    )
  }

  const summary = summaryQuery.data
  const reviews = listQuery.data?.reviews ?? []
  const pagination = listQuery.data?.pagination

  if (summary.totalCount === 0) {
    return (
      <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
        <Typography>Sản phẩm chưa có đánh giá nào.</Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          Mua hàng và nhận hàng xong bạn sẽ đánh giá được sản phẩm này.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ py: 3 }}>
      <ReviewSummary
        summary={summary}
        activeRating={rating}
        onRatingClick={(value) => applyFilter(() => setRating(value))}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2.5, flexWrap: 'wrap' }}>
        {rating && (
          <Chip label={`${rating} sao`} onDelete={() => applyFilter(() => setRating(null))} color="primary" />
        )}
        <Chip
          label={`Có ảnh (${summary.withPhotoCount})`}
          variant={hasPhoto ? 'filled' : 'outlined'}
          color={hasPhoto ? 'primary' : 'default'}
          onClick={() => applyFilter(() => setHasPhoto((v) => !v))}
        />

        <FormControl size="small" sx={{ minWidth: 150, ml: 'auto' }}>
          <Select value={sort} onChange={(e: SelectChangeEvent) => applyFilter(() => setSort(e.target.value as typeof sort))}>
            <MenuItem value="newest">Mới nhất</MenuItem>
            <MenuItem value="helpful">Hữu ích nhất</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ mt: 1 }}>
        {listQuery.isPending ? (
          [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={110} sx={{ my: 2 }} />)
        ) : reviews.length === 0 ? (
          <Box sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>
            Không có đánh giá nào khớp bộ lọc.
          </Box>
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onHelpful={handleHelpful}
              helpfulPending={helpfulMutation.isPending}
            />
          ))
        )}
      </Box>

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}
    </Box>
  )
}
