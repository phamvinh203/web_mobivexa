import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded'
import PostCard from '../../components/Blog/PostCard'
import EmptyState from '../../components/common/EmptyState'
import { POSTS, POST_TAG_LABEL } from '../../mocks/posts'
import type { PostTag } from '../../mocks/posts'

const TAG_FILTERS: { value: PostTag | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'khuyen-mai', label: POST_TAG_LABEL['khuyen-mai'] },
  { value: 'tin-cong-nghe', label: POST_TAG_LABEL['tin-cong-nghe'] },
  { value: 'huong-dan', label: POST_TAG_LABEL['huong-dan'] },
]

export default function BlogListPage() {
  const [activeTag, setActiveTag] = useState<PostTag | 'all'>('all')

  const posts = useMemo(() => {
    const list = activeTag === 'all' ? POSTS : POSTS.filter((p) => p.tag === activeTag)
    return [...list].sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [activeTag])

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        Tin tức &amp; Khuyến mãi
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3 }}>
        Cập nhật ưu đãi mới nhất, tin công nghệ và mẹo sử dụng thiết bị từ Mobivexa.
      </Typography>

      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {TAG_FILTERS.map((filter) => (
          <Chip
            key={filter.value}
            label={filter.label}
            onClick={() => setActiveTag(filter.value)}
            color={activeTag === filter.value ? 'primary' : 'default'}
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Box>

      {posts.length > 0 ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </Box>
      ) : (
        <EmptyState
          icon={ArticleRoundedIcon}
          title="Chưa có bài viết nào"
          description="Hãy quay lại sau, chúng tôi sẽ sớm cập nhật thêm nội dung mới."
          actionLabel="Về trang chủ"
          actionTo="/"
        />
      )}
    </Container>
  )
}
