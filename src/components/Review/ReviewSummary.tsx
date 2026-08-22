import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Rating from '@mui/material/Rating'
import LinearProgress from '@mui/material/LinearProgress'
import type { ReviewSummaryResponse } from '../../services/Review/ReviewTypes'
import { BRAND } from '../../config/brand'

interface ReviewSummaryProps {
  summary: ReviewSummaryResponse
  /** Sao đang lọc; null = tất cả. */
  activeRating: number | null
  onRatingClick: (rating: number | null) => void
}

export default function ReviewSummary({ summary, activeRating, onRatingClick }: ReviewSummaryProps) {
  const { averageRating, totalCount, breakdown } = summary

  return (
    <Box
      sx={{
        display: 'flex',
        gap: { xs: 3, sm: 5 },
        alignItems: 'center',
        flexDirection: { xs: 'column', sm: 'row' },
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        p: 3,
      }}
    >
      <Box sx={{ textAlign: 'center', flexShrink: 0 }}>
        <Typography sx={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>
          {averageRating.toFixed(1)}
        </Typography>
        <Rating value={averageRating} precision={0.1} readOnly size="small" sx={{ mt: 0.5 }} />
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          {totalCount} đánh giá
        </Typography>
      </Box>

      {/* Bấm vào một hàng là lọc theo số sao đó; bấm lại để bỏ lọc */}
      <Box sx={{ flex: 1, width: '100%' }}>
        {[5, 4, 3, 2, 1].map((star) => {
          const count = breakdown[star] ?? 0
          const percent = totalCount > 0 ? (count / totalCount) * 100 : 0
          const active = activeRating === star

          return (
            <Box
              key={star}
              onClick={() => onRatingClick(active ? null : star)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                py: 0.5,
                px: 1,
                mx: -1,
                borderRadius: 1,
                cursor: 'pointer',
                bgcolor: active ? BRAND.paper : 'transparent',
                '&:hover': { bgcolor: BRAND.paper },
              }}
            >
              <Typography variant="body2" sx={{ width: 28, flexShrink: 0, fontWeight: active ? 700 : 400 }}>
                {star} ★
              </Typography>
              <LinearProgress
                variant="determinate"
                value={percent}
                sx={{ flex: 1, height: 6, borderRadius: 999, bgcolor: BRAND.paper }}
              />
              <Typography variant="body2" sx={{ width: 32, textAlign: 'right', color: 'text.secondary' }}>
                {count}
              </Typography>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
