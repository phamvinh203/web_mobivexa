import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import type { Post } from '../../mocks/posts'
import { POST_TAG_LABEL } from '../../mocks/posts'
import { POST_TAG_STYLE } from './postStyle'
import { formatDate } from '../../utils/format'

interface PostCardProps {
  post: Post
}

export default function PostCard({ post }: PostCardProps) {
  const style = POST_TAG_STYLE[post.tag]
  const Icon = style.icon

  return (
    <Box
      component={RouterLink}
      to={`/tin-tuc/${post.slug}`}
      sx={{
        display: 'block',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: '#fff',
        textDecoration: 'none',
        color: 'inherit',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
      }}
    >
      <Box sx={{ position: 'relative', aspectRatio: '16 / 9', background: style.gradient }}>
        <Icon sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 56, color: 'rgba(255,255,255,0.85)' }} />
        <Chip
          label={POST_TAG_LABEL[post.tag]}
          size="small"
          sx={{ position: 'absolute', top: 10, left: 10, fontWeight: 700, bgcolor: '#fff', color: style.color }}
        />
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

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.5, color: 'text.disabled' }}>
          <ScheduleRoundedIcon sx={{ fontSize: 16 }} />
          <Typography variant="caption">
            {formatDate(post.date)} · {post.readMinutes} phút đọc
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
