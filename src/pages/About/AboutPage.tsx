import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { alpha } from '@mui/material/styles'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { BRAND } from '../../config/brand'
import { RETURN_DAYS } from '../../config/store'
import { enterAnimation } from '../../config/motion'

const STATS = [
  { value: '6+', label: 'Năm hoạt động' },
  { value: '50.000+', label: 'Khách hàng tin dùng' },
  { value: '20.000+', label: 'Đơn hàng mỗi tháng' },
  { value: '100%', label: 'Sản phẩm chính hãng' },
]

const MILESTONES = [
  {
    year: '2020',
    title: 'Mobivexa khai trương',
    description: 'Cửa hàng đầu tiên ra mắt với thế mạnh điện thoại chính hãng và dịch vụ hậu mãi tận nơi.',
  },
  {
    year: '2022',
    title: 'Mở rộng danh mục',
    description: 'Bổ sung laptop, tablet và phụ kiện; hợp tác trực tiếp với các nhà phân phối ủy quyền.',
  },
  {
    year: '2024',
    title: '50.000 khách hàng',
    description: 'Vượt cột mốc 50.000 khách hàng tin dùng, triển khai giao hàng nhanh toàn quốc.',
  },
  {
    year: 'Nay',
    title: '20.000 đơn mỗi tháng',
    description: 'Phục vụ hơn 20.000 đơn hàng mỗi tháng với đội ngũ hỗ trợ 24/7 qua mọi kênh.',
  },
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
    title: `Đổi trả trong ${RETURN_DAYS} ngày`,
    description: 'Đổi trả miễn phí nếu sản phẩm lỗi do nhà sản xuất, không cần lý do phức tạp.',
  },
  {
    icon: SupportAgentRoundedIcon,
    title: 'Hỗ trợ tận tâm 24/7',
    description: 'Đội ngũ tư vấn sẵn sàng hỗ trợ trước và sau bán hàng qua mọi kênh liên hệ.',
  },
]

/** Tiêu đề mục theo ngôn ngữ trang chủ: gạch teal + chữ overline cách chữ rộng. */
function SectionEyebrow({ children, center = false }: { children: string; center?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', gap: 1.5 }}>
      <Box sx={{ width: 36, height: 2, bgcolor: BRAND.teal, borderRadius: 1 }} />
      <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 800, letterSpacing: 2.5, lineHeight: 1 }}>
        {children}
      </Typography>
    </Box>
  )
}

/** Hero + stats đè mép: hero chừa pb sẵn, stats Container kéo lên bằng mt âm. */
function Hero() {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        bgcolor: BRAND.ink,
        pt: { xs: 7, md: 10 },
        pb: { xs: 11, md: 13 },
      }}
    >
      {/* Lưới kẻ mờ + ánh sáng teal, copy từ hero trang chủ cho cùng chất liệu */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 80% at 70% 40%, #000 20%, transparent 75%)',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(42% 58% at 76% 40%, ${alpha(BRAND.teal, 0.26)} 0%, transparent 70%)`,
          ...enterAnimation('mv-glow-in', 1400, 200),
        }}
      />
      {/* Vòng tròn mờ trang trí bên phải, ẩn trên mobile để chữ không bị chèn ép */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          right: -140,
          top: '50%',
          translate: '0 -50%',
          width: 440,
          height: 440,
          display: { xs: 'none', md: 'block' },
          pointerEvents: 'none',
        }}
      >
        <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `1px solid ${alpha(BRAND.teal, 0.14)}` }} />
        <Box sx={{ position: 'absolute', inset: '12%', borderRadius: '50%', border: `1px solid ${alpha(BRAND.teal, 0.22)}` }} />
        <Box
          sx={{
            position: 'absolute',
            inset: '24%',
            borderRadius: '50%',
            border: `1.5px dashed ${alpha(BRAND.teal, 0.4)}`,
            '@media (prefers-reduced-motion: no-preference)': { animation: 'mv-orbit 40s linear infinite' },
          }}
        />
      </Box>

      <Container sx={{ position: 'relative' }}>
        <Box sx={{ maxWidth: 680, ...enterAnimation('mv-fade-up', 500) }}>
          <SectionEyebrow>Về Mobivexa</SectionEyebrow>
        </Box>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 34, sm: 46, md: 56 },
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            mt: 2,
            maxWidth: 640,
            ...enterAnimation('mv-fade-up', 600, 100),
          }}
        >
          Nơi tin tưởng mua công nghệ <Box component="span" sx={{ color: BRAND.teal }}>chính hãng</Box>
        </Typography>
        <Typography
          sx={{
            mt: 3,
            maxWidth: 520,
            color: 'grey.400',
            lineHeight: 1.7,
            pl: 2,
            borderLeft: `2px solid ${alpha(BRAND.teal, 0.35)}`,
            ...enterAnimation('mv-fade-up', 600, 200),
          }}
        >
          Mobivexa là điểm đến tin cậy cho điện thoại, laptop, tablet và phụ kiện công nghệ chính hãng — nơi chất lượng
          sản phẩm và trải nghiệm mua sắm luôn được đặt lên hàng đầu.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            mt: 4,
            ...enterAnimation('mv-fade-up', 600, 300),
          }}
        >
          <Button
            component={RouterLink}
            to="/san-pham"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{
              borderRadius: 999,
              px: 3,
              py: 1.25,
              '& .MuiButton-endIcon': { transition: 'transform 250ms cubic-bezier(.2, .7, .2, 1)' },
              '&:hover .MuiButton-endIcon': { transform: 'translateX(4px)' },
            }}
          >
            Khám phá sản phẩm
          </Button>
          <Button
            component={RouterLink}
            to="/lien-he"
            variant="outlined"
            sx={{
              borderRadius: 999,
              px: 3,
              py: 1.25,
              color: '#fff',
              borderColor: 'rgba(255,255,255,.35)',
              '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' },
            }}
          >
            Liên hệ với chúng tôi
          </Button>
        </Box>
      </Container>
    </Box>
  )
}

function StatsStrip() {
  return (
    <Container sx={{ position: 'relative', mt: { xs: -7, md: -9 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {STATS.map((stat, i) => (
          <Box
            key={stat.label}
            sx={{
              p: { xs: 2.5, md: 3 },
              textAlign: 'center',
              bgcolor: '#fff',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 8px 24px rgba(16, 19, 22, .08)',
              ...enterAnimation('mv-fade-up', 600, i * 80),
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: { xs: 24, md: 30 }, color: BRAND.teal }}>
              {stat.value}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {stat.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Container>
  )
}

/** Sứ mệnh (trái) + timeline hành trình (phải) — mục "kể chuyện" của trang. */
function MissionSection() {
  return (
    <Box component="section" sx={{ py: { xs: 7, md: 10 } }}>
      <Container>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
            gap: { xs: 5, md: 8 },
            alignItems: 'center',
          }}
        >
          <Box>
            <SectionEyebrow>Sứ mệnh</SectionEyebrow>
            <Typography variant="h4" component="h2" sx={{ fontWeight: 800, mt: 2, mb: 2, letterSpacing: '-0.01em' }}>
              Mang công nghệ chính hãng đến gần hơn với mọi người
            </Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
              Từ những ngày đầu thành lập, Mobivexa theo đuổi mục tiêu mang công nghệ chính hãng đến gần hơn với mọi
              người, với mức giá hợp lý và dịch vụ hậu mãi đáng tin cậy.
            </Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8, mt: 2 }}>
              Chúng tôi hợp tác trực tiếp với các nhà phân phối ủy quyền để đảm bảo mọi sản phẩm đến tay khách hàng đều
              đạt chuẩn chính hãng, đi kèm chế độ bảo hành minh bạch và rõ ràng.
            </Typography>
          </Box>

          <Box sx={{ position: 'relative', pl: 0.5 }}>
            {/* Đường trục dọc của timeline, chừa mép trên/dưới cho dấu tròn đầu-cuối */}
            <Box
              aria-hidden
              sx={{ position: 'absolute', left: 9, top: 10, bottom: 10, width: 2, bgcolor: alpha(BRAND.ink, 0.1) }}
            />
            {MILESTONES.map((milestone, i) => (
              <Box
                key={milestone.year}
                sx={{
                  position: 'relative',
                  pl: 4.5,
                  pb: i === MILESTONES.length - 1 ? 0 : 3.5,
                  ...enterAnimation('mv-fade-up', 600, i * 90),
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    position: 'absolute',
                    left: 0,
                    top: 4,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: '#fff',
                    border: `2px solid ${alpha(BRAND.teal, 0.55)}`,
                  }}
                >
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: BRAND.teal }} />
                </Box>
                <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 800, letterSpacing: 2, lineHeight: 1 }}>
                  {milestone.year}
                </Typography>
                <Typography sx={{ fontWeight: 700, mt: 0.5 }}>{milestone.title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mt: 0.5 }}>
                  {milestone.description}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

function CommitmentsSection() {
  return (
    <Box component="section" sx={{ pb: { xs: 7, md: 10 } }}>
      <Container>
        <SectionEyebrow>Cam kết</SectionEyebrow>
        <Typography variant="h4" component="h2" sx={{ fontWeight: 800, mt: 2, mb: { xs: 3, md: 4 }, letterSpacing: '-0.01em' }}>
          Cam kết với khách hàng
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 2, md: 3 },
          }}
        >
          {COMMITMENTS.map(({ icon: Icon, title, description }, i) => (
            <Box
              key={title}
              sx={{
                p: 3,
                bgcolor: '#fff',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 8px 24px rgba(16, 19, 22, .06)',
                transition: 'transform 250ms cubic-bezier(.2, .7, .2, 1), border-color 250ms, box-shadow 250ms',
                ...enterAnimation('mv-fade-up', 600, i * 80),
                '@media (hover: hover)': {
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: alpha(BRAND.teal, 0.55),
                    boxShadow: '0 14px 32px rgba(16, 19, 22, .1)',
                  },
                },
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2.5,
                  bgcolor: alpha(BRAND.teal, 0.1),
                }}
              >
                <Icon sx={{ color: BRAND.teal, fontSize: 26 }} aria-hidden />
              </Box>
              <Typography sx={{ fontWeight: 700, mt: 2 }}>{title}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mt: 1 }}>
                {description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  )
}

function ContactCta() {
  return (
    <Box component="section" sx={{ pb: { xs: 7, md: 10 } }}>
      <Container>
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 4,
            p: { xs: 3.5, md: 6 },
            color: '#fff',
            bgcolor: BRAND.ink,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          {/* Ánh sáng teal góc trái, cùng chất liệu hero nhưng đậm hơn để nổi trên banner nhỏ */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `radial-gradient(55% 90% at 12% 110%, ${alpha(BRAND.teal, 0.3)} 0%, transparent 70%)`,
            }}
          />
          <Box sx={{ position: 'relative' }}>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 800 }}>
              Có câu hỏi cần giải đáp?
            </Typography>
            <Typography sx={{ mt: 0.5, color: 'grey.400' }}>
              Đội ngũ Mobivexa luôn sẵn sàng hỗ trợ bạn — mọi lúc, mọi kênh.
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/lien-he"
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{
              position: 'relative',
              borderRadius: 999,
              px: 3,
              py: 1.25,
              flexShrink: 0,
              alignSelf: { xs: 'stretch', sm: 'auto' },
              '& .MuiButton-endIcon': { transition: 'transform 250ms cubic-bezier(.2, .7, .2, 1)' },
              '&:hover .MuiButton-endIcon': { transform: 'translateX(4px)' },
            }}
          >
            Liên hệ ngay
          </Button>
        </Box>
      </Container>
    </Box>
  )
}

export default function AboutPage() {
  return (
    <Box>
      <Hero />
      <StatsStrip />
      <MissionSection />
      <CommitmentsSection />
      <ContactCta />
    </Box>
  )
}
