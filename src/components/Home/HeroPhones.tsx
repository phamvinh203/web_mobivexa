import { Fragment } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import { alpha } from '@mui/material/styles'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined'
import type { ProductCardItem } from '../../services/Product/ProductTypes'
import {
  cloudinaryThumb,
  getCoverImageUrl,
  getDisplayPrice,
} from '../../services/Product/productHelpers'
import { formatVND } from '../../utils/format'
import { BRAND } from '../../config/brand'
import { RETURN_DAYS } from '../../config/store'
import { enterAnimation } from '../../config/motion'
import { productPath } from '../../config/routes'

/** Máy chính rộng tới ~300px, xin Cloudinary bản 2x cho màn retina. */
const MAIN_THUMB_WIDTH = 600
const ORBIT_THUMB_WIDTH = 200

/**
 * Máy quanh vòng đặt ở 4 góc chéo, ngay trên vòng quỹ đạo (bán kính 45% sân
 * khấu). Thứ tự điền: trên phải, dưới trái, trên trái, dưới phải — thiếu máy
 * thì các ô đã điền vẫn cân nhau theo đường chéo.
 */
const ORBIT_OFFSET = 45 * Math.SQRT1_2
const ORBIT_SLOTS = [
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: 1 },
].map(({ x, y }, i) => ({
  left: `${50 + x * ORBIT_OFFSET}%`,
  top: `${50 + y * ORBIT_OFFSET}%`,
  delayMs: 600 + i * 120,
}))
const ORBIT_SIZE = { xs: 60, md: 84 }

/** Số máy khoe trong hero: 1 máy chính + các máy quanh vòng. HomePage cắt đúng con số này. */
export const HERO_COUNT = 1 + ORBIT_SLOTS.length

const HEADLINE = 'Chọn điện thoại đúng chiếc bạn cần'
/** Vị trí các từ trong HEADLINE được tô màu nhấn ("đúng chiếc"). */
const ACCENT_WORDS = new Set([3, 4])
const WORD_STAGGER_MS = 80

const MAIN_DELAY_MS = 350

interface HeroPhonesProps {
  /** Tối đa HERO_COUNT máy — HomePage ghép featured + hàng mới về, máy đầu đứng giữa. */
  products: ProductCardItem[]
  isPending: boolean
}

function ProductImage({ product, width }: { product: ProductCardItem; width: number }) {
  const coverUrl = getCoverImageUrl(product)
  return coverUrl ? (
    <Box
      component="img"
      src={cloudinaryThumb(coverUrl, width)}
      alt={product.name}
      // Ảnh sản phẩm nền trắng: multiply cho nền trắng hoà vào nền đĩa chuyển sắc
      sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', mixBlendMode: 'multiply' }}
    />
  ) : (
    <ImageNotSupportedOutlinedIcon
      sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 40, color: 'text.disabled' }}
    />
  )
}

const HOVER_EASE = '250ms cubic-bezier(.2, .7, .2, 1)'

/**
 * Máy nổi bật nhất: đĩa sáng giữa sân khấu, vòng sáng teal cách một khe, nhãn
 * "Nổi bật" trên mép và tên + giá đè mép dưới. Vòng sáng vẽ bằng `outline` +
 * offset nên khe là trong suốt thật, và cũng là viền focus khi dùng bàn phím.
 */
function MainPhone({ product }: { product: ProductCardItem }) {
  const price = getDisplayPrice(product)

  return (
    <Box
      component={RouterLink}
      to={productPath(product.slug)}
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '54%',
        translate: '-50% -50%',
        color: '#fff',
        textDecoration: 'none',
        textAlign: 'center',
        zIndex: 1,
        outline: 'none',
        ...enterAnimation('mv-rise-in', 900, MAIN_DELAY_MS),
        '& .hero-main-stage': { transition: `transform ${HOVER_EASE}` },
        '& .hero-main-disc': { transition: `box-shadow ${HOVER_EASE}, outline-color ${HOVER_EASE}` },
        '&:hover .hero-main-stage, &:focus-visible .hero-main-stage': { transform: 'translateY(-6px)' },
        '&:hover .hero-main-disc': {
          boxShadow: `inset 0 -16px 32px ${alpha(BRAND.ink, 0.08)}, 0 30px 80px ${alpha(BRAND.teal, 0.45)}`,
          outlineColor: alpha(BRAND.teal, 0.9),
        },
        '&:focus-visible .hero-main-disc': { outline: `2px solid ${BRAND.teal}` },
      }}
    >
      <Box className="hero-main-stage" sx={{ position: 'relative' }}>
        <Box
          className="hero-main-disc"
          sx={{
            position: 'relative',
            aspectRatio: '1 / 1',
            borderRadius: '50%',
            overflow: 'hidden',
            p: '12%',
            background: `radial-gradient(circle at 50% 30%, #fff 0%, ${BRAND.paper} 55%, #E4EAEE 100%)`,
            outline: `1.5px solid ${alpha(BRAND.teal, 0.5)}`,
            outlineOffset: { xs: 6, md: 10 },
            boxShadow: `inset 0 -16px 32px ${alpha(BRAND.ink, 0.08)}, 0 24px 64px ${alpha(BRAND.teal, 0.3)}`,
          }}
        >
          <ProductImage product={product} width={MAIN_THUMB_WIDTH} />
        </Box>

        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: '50%',
            translate: '-50% -50%',
            px: 1.25,
            py: 0.25,
            borderRadius: 999,
            bgcolor: BRAND.teal,
            color: BRAND.ink,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 1,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            boxShadow: `0 4px 14px ${alpha(BRAND.teal, 0.45)}`,
          }}
        >
          Nổi bật
        </Box>
      </Box>

      {/* Hẹp hơn đĩa để không chạm máy ở góc dưới trái / dưới phải */}
      <Box
        sx={{
          display: 'inline-flex',
          flexDirection: 'column',
          maxWidth: '80%',
          mt: -2.5,
          position: 'relative',
          px: 2,
          py: 1,
          borderRadius: 3,
          bgcolor: alpha(BRAND.ink, 0.88),
          border: `1px solid ${alpha(BRAND.teal, 0.4)}`,
          backdropFilter: 'blur(8px)',
        }}
      >
        <Typography
          noWrap
          sx={{ fontWeight: 700, fontSize: { xs: 12, md: 14 }, lineHeight: 1.35 }}
        >
          {product.name}
        </Typography>
        {price && (
          <Typography sx={{ fontWeight: 800, color: BRAND.teal, fontSize: { xs: 13, md: 15 } }}>
            {formatVND(price.salePrice)}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

type OrbitSlot = (typeof ORBIT_SLOTS)[number]

/**
 * Máy nhỏ hình tròn nằm ngay trên vòng quỹ đạo, nhấp nhô lệch nhịp nhau.
 * Ba lớp tách riêng để các transform không đè nhau: link căn tâm lên vòng
 * (`translate`) + keyframe trồi lên, lớp giữa nhấp nhô, đĩa trong cùng phóng
 * to khi hover. Nhãn luôn hiện giá; tên chỉ bung ra khi hover/tab tới ở máy
 * có chuột — màn cảm ứng không hover được nên màn rộng luôn hiện tên, màn nhỏ bỏ.
 */
function OrbitPhone({ product, slot, index }: { product: ProductCardItem; slot: OrbitSlot; index: number }) {
  const price = getDisplayPrice(product)

  return (
    <Box
      component={RouterLink}
      to={productPath(product.slug)}
      sx={{
        position: 'absolute',
        left: slot.left,
        top: slot.top,
        translate: '-50% -50%',
        zIndex: 2,
        width: ORBIT_SIZE,
        height: ORBIT_SIZE,
        color: '#fff',
        textDecoration: 'none',
        outline: 'none',
        ...enterAnimation('mv-rise-in', 800, slot.delayMs),
        '& .hero-orbit-disc': { transition: `transform ${HOVER_EASE}, box-shadow ${HOVER_EASE}` },
        '&:hover, &:focus-visible': { zIndex: 3 },
        '&:hover .hero-orbit-disc, &:focus-visible .hero-orbit-disc': {
          transform: 'scale(1.1)',
          boxShadow: `0 0 0 3px ${BRAND.teal}, 0 12px 32px ${alpha(BRAND.teal, 0.5)}`,
        },
        '&:focus-visible .hero-orbit-disc': { outline: `2px solid ${BRAND.teal}`, outlineOffset: 4 },
        '@media (hover: hover)': {
          '&:hover .hero-orbit-name, &:focus-visible .hero-orbit-name': { maxHeight: '2.8em', maxWidth: 144, opacity: 1 },
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          '@media (prefers-reduced-motion: no-preference)': {
            // Delay âm để mỗi máy bắt đầu ở một pha khác nhau, không nhún đồng loạt
            animation: `mv-float 6s ease-in-out ${index * -1.5}s infinite`,
          },
        }}
      >
        <Box
          className="hero-orbit-disc"
          sx={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            overflow: 'hidden',
            p: '14%',
            background: `radial-gradient(circle at 50% 30%, #fff 0%, ${BRAND.paper} 60%, #E4EAEE 100%)`,
            boxShadow: `0 0 0 3px ${alpha(BRAND.teal, 0.35)}, 0 12px 28px rgba(0,0,0,.4)`,
          }}
        >
          <ProductImage product={product} width={ORBIT_THUMB_WIDTH} />
        </Box>

        <Box
          sx={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            translate: '-50% 0',
            mt: 0.75,
            px: 1,
            py: 0.25,
            width: 'max-content',
            maxWidth: { xs: 96, md: 160 },
            textAlign: 'center',
            borderRadius: 2,
            bgcolor: alpha(BRAND.ink, 0.85),
            border: `1px solid ${alpha(BRAND.teal, 0.3)}`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <Typography
            className="hero-orbit-name"
            sx={{
              display: { xs: 'none', md: '-webkit-box' },
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontWeight: 700,
              fontSize: 12,
              lineHeight: 1.4,
              transition: `max-height ${HOVER_EASE}, max-width ${HOVER_EASE}, opacity ${HOVER_EASE}`,
              // Thu cả bề ngang, không thì tên ẩn vẫn kéo nhãn giá rộng ra
              '@media (hover: hover)': { maxHeight: 0, maxWidth: 0, opacity: 0 },
            }}
          >
            {product.name}
          </Typography>
          {price && (
            <Typography noWrap sx={{ fontWeight: 800, color: BRAND.teal, fontSize: { xs: 11, md: 12 }, lineHeight: 1.4 }}>
              {formatVND(price.salePrice)}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}

/** Các vòng đồng tâm + vòng quỹ đạo nét đứt tạo "sân khấu" cho máy chính. */
function StageRings() {
  const ring = (inset: string, opacity: number) => (
    <Box
      sx={{
        position: 'absolute',
        inset,
        borderRadius: '50%',
        border: `1px solid ${alpha(BRAND.teal, opacity)}`,
      }}
    />
  )

  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', ...enterAnimation('mv-glow-in', 1400, 200) }}>
      {ring('0%', 0.1)}
      {ring('10%', 0.18)}
      <Box
        sx={{
          position: 'absolute',
          inset: '5%',
          borderRadius: '50%',
          border: `1.5px dashed ${alpha(BRAND.teal, 0.45)}`,
          '@media (prefers-reduced-motion: no-preference)': { animation: 'mv-orbit 40s linear infinite' },
          // Chấm sáng chạy theo vòng quỹ đạo
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: -5,
            width: 10,
            height: 10,
            mt: '-5px',
            borderRadius: '50%',
            bgcolor: BRAND.teal,
            boxShadow: `0 0 16px 4px ${alpha(BRAND.teal, 0.7)}`,
          },
        }}
      />
      {/* Bệ sáng dưới chân máy */}
      <Box
        sx={{
          position: 'absolute',
          left: '15%',
          right: '15%',
          bottom: '8%',
          height: '14%',
          borderRadius: '50%',
          background: `radial-gradient(closest-side, ${alpha(BRAND.teal, 0.35)}, transparent)`,
          filter: 'blur(6px)',
        }}
      />
    </Box>
  )
}

/**
 * Hero trang chủ kiểu "sân khấu trưng bày": chữ căn trái, bên phải máy nổi bật
 * nhất đứng giữa các vòng sáng, các máy sau xếp tròn trên vòng quỹ đạo.
 * Phủ rộng hết màn hình nên HomePage đặt ngoài Container.
 *
 * Máy lấy từ featured trước (endpoint đã sắp mới nhất trước), thiếu thì HomePage
 * bù bằng hàng mới về. BE không trả `category` ở /products/featured nên không
 * lọc được riêng điện thoại — cửa hàng bán điện thoại là chính nên lấy nguyên.
 */
export default function HeroPhones({ products, isPending }: HeroPhonesProps) {
  const showStage = isPending || products.length > 0
  const [main, ...orbit] = products

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        bgcolor: BRAND.ink,
        pt: { xs: 6, md: 8 },
        // Chừa chỗ cho TrustBadges kéo ngược lên đè mép dưới
        pb: { xs: 9, md: 11 },
      }}
    >
      {/* Lưới kẻ mờ, nhạt dần ra mép */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 80% at 65% 45%, #000 20%, transparent 75%)',
        }}
      />
      {/* Ánh sáng lệch về phía sân khấu, tách lớp riêng để animate mà không kéo theo chữ */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          transformOrigin: '72% 45%',
          background: `radial-gradient(45% 60% at 72% 45%, ${alpha(BRAND.teal, 0.28)} 0%, transparent 70%)`,
          ...enterAnimation('mv-glow-in', 1400, 300),
        }}
      />

      <Container
        sx={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: showStage ? '1.05fr 1fr' : '1fr' },
          alignItems: 'center',
          gap: { xs: 5, md: 6 },
        }}
      >
        <Box>
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ...enterAnimation('mv-fade-up', 500) }}
          >
            <Box sx={{ width: 36, height: 2, bgcolor: BRAND.teal, borderRadius: 1 }} />
            <Typography variant="overline" sx={{ color: BRAND.teal, fontWeight: 800, letterSpacing: 2.5, lineHeight: 1 }}>
              Điện thoại chính hãng
            </Typography>
          </Box>

          {/* Tách từng chữ để hiện lần lượt. Khoảng trắng giữ là text thật nên
              trình đọc màn hình vẫn đọc liền một câu */}
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: 36, sm: 48, md: 60 },
              // Đủ chỗ cho dấu chồng tiếng Việt (ệ, ầ) không chạm dòng trên
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              mt: 2,
              maxWidth: 600,
            }}
          >
            {HEADLINE.split(' ').map((word, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    ...(ACCENT_WORDS.has(i) && { color: BRAND.teal }),
                    ...enterAnimation('mv-fade-up', 600, i * WORD_STAGGER_MS),
                  }}
                >
                  {word}
                </Box>
              </Fragment>
            ))}
          </Typography>

          <Box sx={enterAnimation('mv-fade-up', 600, 450)}>
            <Typography
              sx={{
                mt: 3,
                maxWidth: 480,
                color: 'grey.400',
                lineHeight: 1.7,
                pl: 2,
                borderLeft: `2px solid ${alpha(BRAND.teal, 0.35)}`,
              }}
            >
              Máy nguyên seal, bảo hành đầy đủ và đổi trả trong {RETURN_DAYS} ngày nếu lỗi nhà sản xuất. Giá từng
              phiên bản dung lượng, màu sắc hiện rõ trước khi đặt.
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 4 }}>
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
                  '& .MuiButton-endIcon': { transition: `transform ${HOVER_EASE}` },
                  '&:hover .MuiButton-endIcon': { transform: 'translateX(4px)' },
                }}
              >
                Xem tất cả điện thoại
              </Button>
              <Button
                component={RouterLink}
                to="/san-pham?sort=newest"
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
                Hàng mới về
              </Button>
            </Box>
          </Box>
        </Box>

        {showStage && (
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              maxWidth: { xs: 380, sm: 460, md: 520 },
              mx: 'auto',
              aspectRatio: '1 / 1',
            }}
          >
            <StageRings />
            {isPending ? (
              [{ left: '50%', top: '50%', size: '54%' }, ...ORBIT_SLOTS.map((s) => ({ ...s, size: ORBIT_SIZE }))].map(
                ({ left, top, size }) => (
                  <Skeleton
                    key={`${left}-${top}`}
                    variant="circular"
                    sx={{
                      position: 'absolute',
                      left,
                      top,
                      width: size,
                      height: 'auto',
                      aspectRatio: '1 / 1',
                      translate: '-50% -50%',
                      bgcolor: 'rgba(255,255,255,.08)',
                    }}
                  />
                ),
              )
            ) : (
              <>
                <MainPhone product={main} />
                {orbit.slice(0, ORBIT_SLOTS.length).map((product, i) => (
                  <OrbitPhone key={product.id} product={product} slot={ORBIT_SLOTS[i]} index={i} />
                ))}
              </>
            )}
          </Box>
        )}
      </Container>
    </Box>
  )
}
