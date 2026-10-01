import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded'
import type { PostCard as PostCardData } from '../../services/Blog/BlogTypes'
import { cloudinaryThumb } from '../../services/Product/productHelpers'
import { formatDate } from '../../utils/format'

interface BlogPostCardProps {
  post: PostCardData
}

/**
 * Card cho dữ liệu blog THẬT từ API — khác `./PostCard.tsx` (dữ liệu giả
 * `src/mocks/posts.ts`, đang được `Home/BlogSection.tsx` dùng và có người khác
 * sửa dở, KHÔNG đụng theo yêu cầu phiên này — xem dev-notes.md).
 *
 * Dùng "stretched link" như `Product/ProductCard.tsx`: anchor phủ kín thẻ nằm
 * NGANG HÀNG (không lồng) với chip danh mục — chip cũng là link riêng
 * (QA-A-004: category `isActive=false` → chỉ hiện text) mà không vi phạm HTML
 * lồng `<a>` trong `<a>`.
 */
export default function BlogPostCard({ post }: BlogPostCardProps) {
  const category = post.category

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: '#fff',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
      }}
    >
      <RouterLink
        to={`/tin-tuc/${post.slug}`}
        aria-label={post.title}
        style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      />

      <Box sx={{ position: 'relative', aspectRatio: '16 / 9', bgcolor: 'grey.100' }}>
        {post.coverImageUrl ? (
          <Box
            component="img"
            src={cloudinaryThumb(post.coverImageUrl, 480)}
            alt={post.title}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <ArticleRoundedIcon
            sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 48, color: 'text.disabled' }}
          />
        )}

        {category &&
          (category.isActive ? (
            <Chip
              component={RouterLink}
              to={`/tin-tuc/danh-muc/${category.slug}`}
              label={category.name}
              size="small"
              clickable
              sx={{ position: 'absolute', top: 10, left: 10, zIndex: 2, fontWeight: 700, bgcolor: '#fff' }}
            />
          ) : (
            <Chip
              label={category.name}
              size="small"
              sx={{
                position: 'absolute',
                top: 10,
                left: 10,
                zIndex: 2,
                fontWeight: 700,
                bgcolor: '#fff',
                color: 'text.disabled',
              }}
            />
          ))}
      </Box>

      <Box sx={{ p: 2 }}>
        <Typography
          sx={{
            fontWeight: 700,
            minHeight: 48,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {post.title}
        </Typography>

        {post.excerpt && (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              mt: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {post.excerpt}
          </Typography>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.5, color: 'text.disabled' }}>
          <ScheduleRoundedIcon sx={{ fontSize: 16 }} />
          <Typography variant="caption">
            {post.publishedAt ? formatDate(post.publishedAt) : 'Chưa xuất bản'} · {post.readingTimeMinutes} phút đọc
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
