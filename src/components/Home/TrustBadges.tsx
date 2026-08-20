import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import { BRAND } from '../../config/brand'

const ITEMS = [
  { icon: LocalShippingRoundedIcon, title: 'Miễn phí vận chuyển', subtitle: 'Cho đơn từ 500.000₫' },
  { icon: VerifiedRoundedIcon, title: 'Hàng chính hãng 100%', subtitle: 'Cam kết nguồn gốc rõ ràng' },
  { icon: AutorenewRoundedIcon, title: 'Đổi trả trong 7 ngày', subtitle: 'Miễn phí đổi trả lỗi NSX' },
  { icon: SupportAgentRoundedIcon, title: 'Hỗ trợ 24/7', subtitle: 'Tư vấn tận tâm mọi lúc' },
]

export default function TrustBadges() {
  return (
    <Box sx={{ bgcolor: BRAND.paper, py: 4 }}>
      <Container sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 3 }}>
        {ITEMS.map(({ icon: Icon, title, subtitle }) => (
          <Box key={title} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Icon sx={{ color: BRAND.teal, fontSize: 32, flexShrink: 0 }} />
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            </Box>
          </Box>
        ))}
      </Container>
    </Box>
  )
}
