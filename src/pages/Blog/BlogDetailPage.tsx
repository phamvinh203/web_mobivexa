import { useParams, Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import PostCard from '../../components/Blog/PostCard'
import { POSTS, POST_TAG_LABEL } from '../../mocks/posts'
import { POST_TAG_STYLE } from '../../components/Blog/postStyle'
import { formatDate } from '../../utils/format'

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const post = POSTS.find((p) => p.slug === slug)

  if (!post) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
          Không tìm thấy bài viết
        </Typography>
        <Button component={RouterLink} to="/tin-tuc" variant="contained" sx={{ mt: 2 }}>
          Quay lại Tin tức
        </Button>
      </Container>
    )
  }

  const style = POST_TAG_STYLE[post.tag]
  const Icon = style.icon
  const related = POSTS.filter((p) => p.tag === post.tag && p.slug !== post.slug).slice(0, 3)

  return (
    <Container sx={{ py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Trang chủ
        </Link>
        <Link component={RouterLink} to="/tin-tuc" underline="hover" color="inherit">
          Tin tức
        </Link>
        <Typography color="text.primary">{post.title}</Typography>
      </Breadcrumbs>

      <Box sx={{ maxWidth: 760, mx: 'auto' }}>
        <Chip label={POST_TAG_LABEL[post.tag]} size="small" sx={{ fontWeight: 700, bgcolor: `${style.color}1a`, color: style.color }} />

        <Typography variant="h4" sx={{ fontWeight: 800, mt: 2 }}>
          {post.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.5, color: 'text.secondary' }}>
          <ScheduleRoundedIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2">
            {formatDate(post.date)} · {post.readMinutes} phút đọc
          </Typography>
        </Box>

        <Box
          sx={{
            mt: 3,
            borderRadius: 3,
            aspectRatio: { xs: '16 / 10', sm: '21 / 9' },
            background: style.gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon sx={{ fontSize: 88, color: 'rgba(255,255,255,0.85)' }} />
        </Box>

        <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {post.content.map((paragraph, index) => (
            <Typography key={index} sx={{ color: 'text.primary', lineHeight: 1.9 }}>
              {paragraph}
            </Typography>
          ))}
        </Box>
      </Box>

      {related.length > 0 && (
        <Box sx={{ mt: 8, maxWidth: 1040, mx: 'auto' }}>
          <Divider sx={{ mb: 4 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 2.5 }}>
            Bài viết liên quan
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </Box>
        </Box>
      )}
    </Container>
  )
}
