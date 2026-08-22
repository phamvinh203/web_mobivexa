import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Rating from '@mui/material/Rating'
import Skeleton from '@mui/material/Skeleton'
import Divider from '@mui/material/Divider'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import AccountLayout from '../../components/Account/AccountLayout'
import ReviewFormDialog from '../../components/Review/ReviewFormDialog'
import ProductThumb from '../../components/common/ProductThumb'
import EmptyState from '../../components/common/EmptyState'
import QueryErrorAlert from '../../components/common/QueryErrorAlert'
import PaginationBar from '../../components/common/PaginationBar'
import { usePageParam } from '../../hooks/usePageParam'
import {
  deleteMyReview,
  getMyReviews,
  getPendingReviews,
  reviewKeys,
} from '../../services/Review/ReviewService'
import type { MyReview, PendingReviewItem } from '../../services/Review/ReviewTypes'
import { cloudinaryThumb, getVariantImageUrl } from '../../services/Product/productHelpers'
import { toastApiError } from '../../utils/apiError'
import { formatDate, formatVND } from '../../utils/format'

const PAGE_SIZE = 10

/** Dialog đang mở cho việc gì — một state thay vì ba, nên không có trạng thái vô nghĩa. */
type DialogTarget = { mode: 'create'; item: PendingReviewItem } | { mode: 'edit'; review: MyReview }

export default function MyReviewsPage() {
  const queryClient = useQueryClient()
  const [target, setTarget] = useState<DialogTarget | null>(null)
  const [page, setPage] = usePageParam()
  const query = { page, limit: PAGE_SIZE }

  const pendingQuery = useQuery({ queryKey: reviewKeys.pending, queryFn: getPendingReviews })
  const mineQuery = useQuery({
    queryKey: reviewKeys.mine(query),
    queryFn: () => getMyReviews(query),
    placeholderData: keepPreviousData,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteMyReview,
    onSuccess: () => {
      toast.info('Đã xoá đánh giá')
      queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
    onError: (err) => toastApiError(err, 'Không xoá được đánh giá'),
  })

  const pending = pendingQuery.data ?? []
  const mine = mineQuery.data?.reviews ?? []
  const pagination = mineQuery.data?.pagination
  const isLoading = pendingQuery.isPending || mineQuery.isPending

  if (isLoading) {
    return (
      <AccountLayout title="Đánh giá" description="Đánh giá sản phẩm đã nhận và quản lý nhận xét của bạn.">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[0, 1].map((i) => (
            <Skeleton key={i} variant="rounded" height={96} />
          ))}
        </Box>
      </AccountLayout>
    )
  }

  if (pendingQuery.isError || mineQuery.isError) {
    return (
      <AccountLayout title="Đánh giá" description="Đánh giá sản phẩm đã nhận và quản lý nhận xét của bạn.">
        <QueryErrorAlert
          message="Không tải được đánh giá."
          onRetry={() => {
            pendingQuery.refetch()
            mineQuery.refetch()
          }}
        />
      </AccountLayout>
    )
  }

  // Chưa có gì để làm lẫn để xem — một khối trống thay vì hai tiêu đề rỗng
  if (pending.length === 0 && (pagination?.total ?? 0) === 0) {
    return (
      <AccountLayout title="Đánh giá" description="Đánh giá sản phẩm đã nhận và quản lý nhận xét của bạn.">
        <EmptyState
          compact
          icon={RateReviewOutlinedIcon}
          title="Bạn chưa có đánh giá nào"
          description="Sau khi nhận hàng, bạn có thể đánh giá sản phẩm ngay tại đây."
          actionLabel="Xem đơn hàng"
          actionTo="/tai-khoan/don-hang"
        />
      </AccountLayout>
    )
  }

  return (
    <AccountLayout title="Đánh giá" description="Đánh giá sản phẩm đã nhận và quản lý nhận xét của bạn.">
      {/* Chỉ dòng hàng thuộc đơn ĐÃ GIAO mà chưa đánh giá mới xuất hiện ở đây */}
      {pending.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Chờ đánh giá ({pending.length})</Typography>

          {pending.map((item) => (
            <Box
              key={item.id}
              sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}
            >
              <ProductThumb url={getVariantImageUrl(item.variant)} alt={item.productName} />

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{item.productName}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {formatVND(item.unitPrice)} x {item.quantity} · đơn #{item.order.orderCode}
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="small"
                onClick={() => setTarget({ mode: 'create', item })}
                sx={{ borderRadius: 999, flexShrink: 0 }}
              >
                Viết đánh giá
              </Button>
            </Box>
          ))}

          <Divider sx={{ mt: 4 }} />
        </Box>
      )}

      <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Đã đánh giá ({pagination?.total ?? 0})</Typography>

      {mine.length === 0 ? (
        <Typography sx={{ color: 'text.secondary', py: 2 }}>Chưa có đánh giá nào.</Typography>
      ) : (
        mine.map((review) => (
          <Box key={review.id} sx={{ display: 'flex', gap: 2, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <ProductThumb url={review.product.images[0]?.url} alt={review.product.name} />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                component={RouterLink}
                to={`/san-pham/${review.product.slug}`}
                sx={{ fontWeight: 600, textDecoration: 'none', color: 'text.primary', '&:hover': { color: 'primary.main' } }}
              >
                {review.product.name}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
                <Rating value={review.rating} readOnly size="small" />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {formatDate(review.createdAt)}
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, whiteSpace: 'pre-line' }}>
                {review.content}
              </Typography>

              {review.photos.length > 0 && (
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  {review.photos.map((photo) => (
                    <Box
                      key={photo.id}
                      component="img"
                      src={cloudinaryThumb(photo.url, 96)}
                      alt=""
                      loading="lazy"
                      sx={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 1.5 }}
                    />
                  ))}
                </Box>
              )}

              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                {/* Quá 30 ngày BE trả 400 — cố tình không mirror quy tắc theo thời
                    gian ở FE, lệch đồng hồ máy khách là chặn oan. Lỗi hiện bằng toast. */}
                <Button size="small" onClick={() => setTarget({ mode: 'edit', review })}>
                  Sửa
                </Button>
                <Button
                  size="small"
                  color="error"
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    if (window.confirm('Xoá đánh giá này?')) deleteMutation.mutate(review.id)
                  }}
                >
                  Xoá
                </Button>
              </Box>
            </Box>
          </Box>
        ))
      )}

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}

      <ReviewFormDialog
        open={target !== null}
        onClose={() => setTarget(null)}
        pendingItem={target?.mode === 'create' ? target.item : null}
        review={target?.mode === 'edit' ? target.review : null}
      />
    </AccountLayout>
  )
}
