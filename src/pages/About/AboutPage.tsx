import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { BRAND } from '../../config/brand'

const STATS = [
  { value: '6+', label: 'Năm hoạt động' },
  { value: '50.000+', label: 'Khách hàng tin dùng' },
  { value: '20.000+', label: 'Đơn hàng mỗi tháng' },
  { value: '100%', label: 'Sản phẩm chính hãng' },
]

const COMMITMENTS = [
  {
    icon: VerifiedRoundedIcon,
    title: 'Hàng chính hãng 100%',
    description: 'Mọi sản phẩm đều có tem chống giả và phiếu bảo hành từ nhà phân phối ủy quyền.',
  },
  {
    icon: LocalShippingRoundedIcon,
    title: 'Giao hàng nhanh toàn quốc',
    description: 'Giao trong 2 giờ tại nội thành, 1-3 ngày cho các tỉnh thành khác trên cả nước.',
  },
  {
    icon: AutorenewRoundedIcon,
    title: 'Đổi trả trong 7 ngày',
    description: 'Đổi trả miễn phí nếu sản phẩm lỗi do nhà sản xuất, không cần lý do phức tạp.',
  },
  {
    icon: SupportAgentRoundedIcon,
    title: 'Hỗ trợ tận tâm 24/7',
    description: 'Đội ngũ tư vấn sẵn sàng hỗ trợ trước và sau bán hàng qua mọi kênh liên hệ.',
  },
]

export default function AboutPage() {
  return (
    <Box>
      <Box sx={{ background: `linear-gradient(120deg, ${BRAND.teal} 0%, #00655A 100%)`, color: '#fff' }}>
        <Container sx={{ py: { xs: 6, md: 8 }, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 800, fontSize: { xs: 28, md: 40 } }}>
            Về Mobivexa
          </Typography>
          <Typography sx={{ mt: 2, color: 'rgba(255,255,255,0.9)', maxWidth: 640, mx: 'auto' }}>
            Mobivexa là điểm đến tin cậy cho điện thoại, laptop, tablet và phụ kiện công nghệ chính hãng — nơi
            chất lượng sản phẩm và trải nghiệm mua sắm luôn được đặt lên hàng đầu.
          </Typography>
        </Container>
      </Box>

      <Container sx={{ py: { xs: 5, md: 7 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
            textAlign: 'center',
          }}
        >
          {STATS.map((stat) => (
            <Box key={stat.label}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: BRAND.teal }}>
                {stat.value}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: { xs: 6, md: 8 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 5, alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
              Sứ mệnh của chúng tôi
            </Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
              Từ những ngày đầu thành lập, Mobivexa theo đuổi mục tiêu mang công nghệ chính hãng đến gần hơn với
              mọi người, với mức giá hợp lý và dịch vụ hậu mãi đáng tin cậy.
            </Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8, mt: 2 }}>
              Chúng tôi hợp tác trực tiếp với các nhà phân phối ủy quyền để đảm bảo mọi sản phẩm đến tay khách
              hàng đều đạt chuẩn chính hãng, đi kèm chế độ bảo hành minh bạch và rõ ràng.
            </Typography>
          </Box>

          <Box
            sx={{
              borderRadius: 4,
              aspectRatio: '4 / 3',
              background: 'linear-gradient(135deg, #4A8FE0 0%, #1B3F73 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <VerifiedRoundedIcon sx={{ fontSize: 96, color: 'rgba(255,255,255,0.85)' }} />
          </Box>
        </Box>

        <Box sx={{ mt: { xs: 6, md: 8 } }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 3, textAlign: 'center' }}>
            Cam kết với khách hàng
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3 }}>
            {COMMITMENTS.map(({ icon: Icon, title, description }) => (
              <Box
                key={title}
                sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}
              >
                <Icon sx={{ fontSize: 36, color: BRAND.teal }} />
                <Typography sx={{ fontWeight: 700, mt: 1.5 }}>{title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                  {description}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            mt: { xs: 6, md: 8 },
            borderRadius: 4,
            p: { xs: 3, md: 5 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            color: '#fff',
            background: `linear-gradient(120deg, ${BRAND.ink} 0%, #2E3538 100%)`,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Có câu hỏi cần giải đáp?
            </Typography>
            <Typography sx={{ mt: 0.5, color: 'rgba(255,255,255,0.85)' }}>
              Đội ngũ Mobivexa luôn sẵn sàng hỗ trợ bạn.
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/lien-he"
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{ bgcolor: BRAND.teal, borderRadius: 999, px: 3, flexShrink: 0, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            Liên hệ ngay
          </Button>
        </Box>
      </Container>
    </Box>
  )
}
