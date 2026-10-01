import Box from '@mui/material/Box'
import SectionHeading from './SectionHeading'
import PostCard from '../Blog/PostCard'
import { POSTS } from '../../mocks/posts'

const POST_COUNT = 3

// Mock tĩnh nên sắp một lần lúc nạp module. Có API blog thì chuyển sang useQuery.
const LATEST_POSTS = [...POSTS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, POST_COUNT)

export default function BlogSection() {
  return (
    <Box component="section" sx={{ py: 4 }}>
      <SectionHeading eyebrow="Tin tức" title="Tin mới từ Mobivexa" viewAllTo="/tin-tuc" />

      <Box
        data-stagger
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}
      >
        {LATEST_POSTS.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </Box>
    </Box>
  )
}
