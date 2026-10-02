import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Rating from '@mui/material/Rating'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import type { PublicReview } from '../../services/Review/ReviewTypes'
import { cloudinaryThumb, formatVariantSpecs } from '../../services/Product/productHelpers'
import { formatDate } from '../../utils/format'
import { BRAND } from '../../config/brand'

const PHOTO_SIZE = 72

interface ReviewCardProps {
  review: PublicReview
  onHelpful: (id: string) => void
  helpfulPending?: boolean
}

export default function ReviewCard({ review, onHelpful, helpfulPending }: ReviewCardProps) {
  const specs = formatVariantSpecs(review.orderItem)

  return (
    <Box sx={{ py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <Avatar src={review.user.avatarUrl ?? undefined} sx={{ width: 40, height: 40, bgcolor: BRAND.teal, color: BRAND.ink }}>
          {review.user.fullName.charAt(0)}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700 }}>{review.user.fullName}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Rating value={review.rating} readOnly size="small" />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {formatDate(review.createdAt)}
            </Typography>
          </Box>
          {specs && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Phân loại: {specs}
            </Typography>
          )}
        </Box>
      </Box>

      <Typography sx={{ mt: 1.5, whiteSpace: 'pre-line' }}>{review.content}</Typography>

      {review.photos.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
          {review.photos.map((photo) => (
            <Box
              key={photo.id}
              component="img"
              src={cloudinaryThumb(photo.url, PHOTO_SIZE * 2)}
              alt=""
              loading="lazy"
              sx={{ width: PHOTO_SIZE, height: PHOTO_SIZE, objectFit: 'cover', borderRadius: 2, bgcolor: BRAND.paper }}
            />
          ))}
        </Box>
      )}

      {/* Phản hồi của shop — chỉ có khi admin đã trả lời */}
      {review.replyContent && (
        <Box sx={{ mt: 1.5, p: 2, bgcolor: BRAND.paper, borderRadius: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            Phản hồi từ Mobivexa
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, whiteSpace: 'pre-line' }}>
            {review.replyContent}
          </Typography>
        </Box>
      )}

      {/* Toggle: bấm lần nữa là bỏ, BE trả về số đếm mới */}
      <Button
        size="small"
        startIcon={<ThumbUpOutlinedIcon sx={{ fontSize: 16 }} />}
        disabled={helpfulPending}
        onClick={() => onHelpful(review.id)}
        sx={{ mt: 1, color: 'text.secondary' }}
      >
        Hữu ích ({review._count.helpful})
      </Button>
    </Box>
  )
}
