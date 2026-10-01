import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import { BRAND } from '../../config/brand'
import { enterAnimation } from '../../config/motion'
import { FREE_SHIPPING_THRESHOLD, RETURN_DAYS } from '../../config/store'
import { formatVND } from '../../utils/format'

const ITEMS = [
  { icon: LocalShippingRoundedIcon, title: 'Miễn phí vận chuyển', subtitle: `Cho đơn từ ${formatVND(FREE_SHIPPING_THRESHOLD)}` },
  { icon: VerifiedRoundedIcon, title: 'Hàng chính hãng 100%', subtitle: 'Cam kết nguồn gốc rõ ràng' },
  { icon: AutorenewRoundedIcon, title: `Đổi trả trong ${RETURN_DAYS} ngày`, subtitle: 'Miễn phí đổi trả lỗi NSX' },
  { icon: SupportAgentRoundedIcon, title: 'Hỗ trợ 24/7', subtitle: 'Tư vấn tận tâm mọi lúc' },
]

/** Hiện sau khi 3 máy trong hero đã trồi lên xong. */
const START_DELAY_MS = 900
const STAGGER_MS = 80

/**
 * 4 thẻ cam kết đè lên mép dưới hero. Tự bọc Container và kéo ngược lên bằng
 * `mt` âm — hero chừa sẵn `pb` cho phần bị đè nên thẻ không che máy.
 */
export default function TrustBadges() {
  return (
    <Container sx={{ position: 'relative', mt: { xs: -5, md: -6 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {ITEMS.map(({ icon: Icon, title, subtitle }, i) => (
          <Box
            key={title}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: { xs: 1.5, md: 2 },
              bgcolor: '#fff',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 8px 24px rgba(16, 19, 22, .08)',
              ...enterAnimation('mv-fade-up', 600, START_DELAY_MS + i * STAGGER_MS),
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                bgcolor: alpha(BRAND.teal, 0.1),
              }}
            >
              <Icon sx={{ color: BRAND.teal, fontSize: 26 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Container>
  )
}
