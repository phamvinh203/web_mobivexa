# Thiết kế lại trang chủ + animation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Làm lại trang chủ theo phong cách tối, sang trọng, thêm 4 khối mới và chuyển động mức "vừa phải".

**Architecture:** Animation dùng CSS keyframes khai ở `index.css`, gọi qua một hàm `enterAnimation()` dùng chung (có sẵn chặn reduced-motion). Khi khối cuộn tới thì `<Reveal>` (IntersectionObserver) gắn `data-reveal`. Các khối mới là component độc lập trong `src/components/Home/`, dùng lại hook, service và `ProductSection` đã có. `HomePage` chỉ xếp thứ tự.

**Tech Stack:** React 19, MUI 9 (`sx`, emotion), TanStack Query 5, React Router 7, Vite 8, TypeScript 6.

**Spec:** `docs/superpowers/specs/2026-09-22-homepage-redesign-design.md`

## Global Constraints

- Không thêm dependency, `package.json` không đổi
- Mọi animation lúc xuất hiện đi qua `enterAnimation()` (`src/config/motion.ts`): chỉ chạy trong `@media (prefers-reduced-motion: no-preference)`, fill-mode `backwards`
- Chỉ animate `transform` và `opacity`, không có animation lặp vô hạn
- Chữ hiển thị và comment viết tiếng Việt, theo giọng comment đang có trong repo
- Không đổi hover của `ProductCard`, không đổi Header và Footer
- `npm run build` phải qua. `npm run lint` phải **0 errors, 3 warnings** (baseline trước khi sửa, không thêm warning mới)
- Dev server: `npm run dev` ở cổng **5001**. Backend: `http://localhost:5000/api`
- Project không có framework test. Mỗi task được kiểm bằng build, lint và xem trong browser

## Cấu trúc file

| File | Trách nhiệm | Task |
|------|-------------|------|
| `src/config/motion.ts` (mới) | `enterAnimation(keyframe, durationMs, delayMs)` | 1 |
| `src/index.css` (sửa) | `@keyframes mv-fade-up`, `mv-rise-in`, `mv-glow-in` | 1 |
| `src/components/common/Reveal.tsx` (mới) | Hiện khi cuộn tới, 1 lần; con trong `[data-stagger]` hiện lần lượt | 1 |
| `src/components/Product/ProductGrid.tsx` (sửa) | Gắn `data-stagger` lên lưới | 1 |
| `src/components/Home/SectionHeading.tsx` (mới) | Tiêu đề khối kiểu mới | 2 |
| `src/components/Home/ProductSection.tsx` (sửa) | Dùng `SectionHeading`, thêm prop `eyebrow` | 2 |
| `src/components/Home/BrandStrip.tsx` (sửa) | Thêm tiêu đề | 2 |
| `src/components/Home/AllProductsSection.tsx` (sửa) | Truyền `eyebrow` | 2 |
| `src/components/Home/HeroPhones.tsx` (viết lại) | Hero tối phủ rộng | 3 |
| `src/components/Home/TrustBadges.tsx` (viết lại) | 4 thẻ trắng đè mép dưới hero | 3 |
| `src/components/Home/CategorySection.tsx` (mới) | Mua theo danh mục | 4 |
| `src/components/Home/PriceRangeSection.tsx` (mới) | Mua theo ngân sách | 4 |
| `src/components/Home/TagSection.tsx` (mới) | Chọn theo nhu cầu | 5 |
| `src/components/Home/BlogSection.tsx` (mới) | Tin mới | 5 |
| `src/pages/Home/HomePage.tsx` (sửa) | Xếp thứ tự khối | 1–5 |
| `.claude/launch.json` (mới, đã gitignore) | Cấu hình dev server cho browser pane | 6 |

---

### Task 1: Nền tảng chuyển động — `enterAnimation`, keyframes, `<Reveal>`

**Files:**
- Create: `src/config/motion.ts`
- Create: `src/components/common/Reveal.tsx`
- Modify: `src/index.css` (thêm vào cuối)
- Modify: `src/components/Product/ProductGrid.tsx` (khối `return` cuối)
- Modify: `src/pages/Home/HomePage.tsx`

**Interfaces:**
- Produces: `enterAnimation(keyframe: 'mv-fade-up' | 'mv-rise-in' | 'mv-glow-in', durationMs: number, delayMs?: number)` trả về object `sx`. `<Reveal delayMs?: number>{children}</Reveal>`. Thuộc tính `data-stagger` trên phần tử cha thì các con hiện lần lượt.

- [ ] **Step 1: Tạo `src/config/motion.ts`**

```ts
/**
 * Hiệu ứng xuất hiện dùng chung cho trang chủ. Keyframes khai ở index.css.
 *
 * - Bọc trong prefers-reduced-motion: người đã tắt chuyển động thấy ngay trạng
 *   thái cuối, không có lúc nào nội dung bị ẩn.
 * - fill-mode `backwards` chứ không phải `both`: `both` giữ transform của
 *   keyframe cuối sau khi chạy xong và đè mất transform lúc hover của card.
 */
export type EnterKeyframe = 'mv-fade-up' | 'mv-rise-in' | 'mv-glow-in'

const EASE_OUT = 'cubic-bezier(.2, .7, .2, 1)'

export function enterAnimation(keyframe: EnterKeyframe, durationMs: number, delayMs = 0) {
  return {
    '@media (prefers-reduced-motion: no-preference)': {
      animation: `${keyframe} ${durationMs}ms ${EASE_OUT} ${delayMs}ms backwards`,
    },
  }
}
```

- [ ] **Step 2: Thêm keyframes vào cuối `src/index.css`**

```css

/* Keyframes cho enterAnimation() ở src/config/motion.ts. Chỉ khai `from`: điểm
   cuối là style thật của phần tử, nên lớp ánh sáng giữ được độ mờ riêng. */
@keyframes mv-fade-up {
  from { opacity: 0; transform: translateY(24px); }
}
@keyframes mv-rise-in {
  from { opacity: 0; transform: translateY(60px); }
}
@keyframes mv-glow-in {
  from { opacity: 0; transform: scale(0.4); }
}
```

- [ ] **Step 3: Tạo `src/components/common/Reveal.tsx`**

```tsx
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import { enterAnimation } from '../../config/motion'

const DURATION_MS = 600
/** Con trong [data-stagger] hiện cách nhau 60ms… */
const STAGGER_MS = 60
/** …tối đa 8 bước: lưới 12 máy không bắt người xem chờ tới con cuối. */
const MAX_STAGGER_STEPS = 8

type Phase = 'waiting' | 'running' | 'done'

function staggerRules(delayMs: number) {
  const rules: Record<string, ReturnType<typeof enterAnimation>> = {}
  for (let step = 1; step <= MAX_STAGGER_STEPS; step++) {
    // Bước cuối bắt cả con thứ 9 trở đi để chúng hiện cùng lúc với con thứ 8
    const nth = step === MAX_STAGGER_STEPS ? `n + ${step}` : `${step}`
    rules[`&[data-reveal="running"] [data-stagger] > :nth-child(${nth})`] = enterAnimation(
      'mv-fade-up',
      DURATION_MS,
      delayMs + (step - 1) * STAGGER_MS,
    )
  }
  return rules
}

interface RevealProps {
  children: ReactNode
  /** Chờ thêm trước khi hiện, ms. */
  delayMs?: number
}

/**
 * Cho khối hiện dần + trượt lên khi cuộn tới, MỘT lần. Con nằm trong phần tử
 * có `data-stagger` (lưới sản phẩm, ô danh mục…) thì hiện lần lượt.
 *
 * Chạy xong thì gỡ luật animation: card mount về sau (đổi tab tag, đổi hãng)
 * hiện ngay chứ không chạy lại hiệu ứng lần lượt.
 */
export default function Reveal({ children, delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Không có IntersectionObserver thì bỏ hiệu ứng — thà mất chuyển động còn hơn mất nội dung
  const [phase, setPhase] = useState<Phase>(() =>
    typeof IntersectionObserver === 'undefined' ? 'done' : 'waiting',
  )

  useEffect(() => {
    const el = ref.current
    if (!el || phase !== 'waiting') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setPhase('running')
      },
      // Tính theo màn hình chứ không theo tỉ lệ khối: lưới "Tất cả" trên mobile
      // cao hơn 2 màn hình, threshold theo % khối sẽ không bao giờ chạm tới
      { rootMargin: '0px 0px -15% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [phase])

  useEffect(() => {
    if (phase !== 'running') return
    const total = delayMs + (MAX_STAGGER_STEPS - 1) * STAGGER_MS + DURATION_MS
    const timer = setTimeout(() => setPhase('done'), total)
    return () => clearTimeout(timer)
  }, [phase, delayMs])

  return (
    <Box
      ref={ref}
      data-reveal={phase}
      sx={{
        '@media (prefers-reduced-motion: no-preference)': {
          '&[data-reveal="waiting"]': { opacity: 0 },
        },
        '&[data-reveal="running"]': enterAnimation('mv-fade-up', DURATION_MS, delayMs),
        ...staggerRules(delayMs),
      }}
    >
      {children}
    </Box>
  )
}
```

- [ ] **Step 4: Gắn `data-stagger` vào lưới trong `ProductGrid.tsx`**

Thay khối `return` cuối:

```tsx
  return (
    <Box sx={GRID_SX}>
      {products.map((product) => (
```

bằng:

```tsx
  // data-stagger chỉ có tác dụng khi nằm trong <Reveal>, trang khác không đổi
  return (
    <Box sx={GRID_SX} data-stagger>
      {products.map((product) => (
```

- [ ] **Step 5: Bọc các khối trong `HomePage.tsx` bằng `<Reveal>`**

Thêm import sau dòng `import AllProductsSection …`:

```tsx
import Reveal from '../../components/common/Reveal'
```

Thay khối `<Container sx={{ py: 4 }}>…</Container>` của BrandStrip và toàn bộ `<BannerRails>…</BannerRails>` bằng:

```tsx
      <Container sx={{ py: 4 }}>
        <Reveal>
          <BrandStrip />
        </Reveal>
      </Container>

      <TrustBadges />

      {/* Từ đây trở xuống có cột banner LEFT/RIGHT kẹp hai bên nếu admin tạo */}
      <BannerRails>
        <Reveal>
          <ProductSection
            title="Sản phẩm nổi bật"
            subtitle="Được yêu thích nhất tuần này"
            products={featuredProducts}
            isLoading={featured.isPending}
            isError={featured.isError}
            onRetry={() => featured.refetch()}
          />
        </Reveal>

        <BannerStrip position="HORIZONTAL" width={RAILED_WIDTH} />

        {/* BE chưa lưu soldCount nên không xếp được "bán chạy" — dùng hàng mới về thay */}
        <Reveal>
          <ProductSection
            title="Hàng mới về"
            subtitle="Vừa lên kệ tại Mobivexa"
            products={newest.data?.products ?? []}
            isLoading={newest.isPending}
            isError={newest.isError}
            onRetry={() => newest.refetch()}
            viewAllTo="/san-pham?sort=newest"
          />
        </Reveal>

        <Reveal>
          <AllProductsSection />
        </Reveal>
      </BannerRails>
```

- [ ] **Step 6: Build + lint**

Run: `npm run build` → Expected: `✓ built`, không có lỗi TS.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.

- [ ] **Step 7: Xem trong browser** (`http://localhost:5001`): cuộn xuống thì các khối sản phẩm hiện dần và card hiện lần lượt, cuộn lên rồi xuống lại thì không chạy lại. Hover card vẫn nhấc lên như cũ.

- [ ] **Step 8: Commit**

```bash
git add src/config/motion.ts src/index.css src/components/common/Reveal.tsx src/components/Product/ProductGrid.tsx src/pages/Home/HomePage.tsx
git commit -m "🎉: Thêm Reveal và keyframes dùng chung cho hiệu ứng trang chủ"
```

---

### Task 2: Tiêu đề khối kiểu mới — `SectionHeading`

**Files:**
- Create: `src/components/Home/SectionHeading.tsx`
- Modify: `src/components/Home/ProductSection.tsx`
- Modify: `src/components/Home/BrandStrip.tsx`
- Modify: `src/components/Home/AllProductsSection.tsx`
- Modify: `src/pages/Home/HomePage.tsx`

**Interfaces:**
- Produces: `<SectionHeading title eyebrow? subtitle? viewAllTo? dark? />`. `ProductSection` nhận thêm `eyebrow?: string`.

- [ ] **Step 1: Tạo `src/components/Home/SectionHeading.tsx`**

```tsx
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'

interface SectionHeadingProps {
  title: string
  /** Chữ nhỏ màu xanh phía trên tiêu đề. */
  eyebrow?: string
  subtitle?: string
  /** Bỏ trống thì không có link "Xem tất cả". */
  viewAllTo?: string
  /** Khối nền tối (Tầm giá) cần chữ sáng. */
  dark?: boolean
}

/** Tiêu đề chung cho mọi khối trang chủ — một kiểu, một chỗ sửa. */
export default function SectionHeading({ title, eyebrow, subtitle, viewAllTo, dark = false }: SectionHeadingProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
      <Box>
        {eyebrow && (
          <Typography
            variant="overline"
            sx={{ display: 'block', color: 'primary.main', fontWeight: 800, letterSpacing: 1.5, lineHeight: 1.6 }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, color: dark ? '#fff' : 'text.primary' }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: dark ? 'grey.400' : 'text.secondary', mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {viewAllTo && (
        <Link
          component={RouterLink}
          to={viewAllTo}
          underline="hover"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 700, whiteSpace: 'nowrap' }}
        >
          Xem tất cả <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
        </Link>
      )}
    </Box>
  )
}
```

- [ ] **Step 2: Viết lại `src/components/Home/ProductSection.tsx`**

```tsx
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import SectionHeading from './SectionHeading'
import ProductGrid from '../Product/ProductGrid'
import type { ProductCardItem } from '../../services/Product/ProductTypes'

interface ProductSectionProps {
  title: string
  /** Chữ nhỏ màu xanh trên tiêu đề — trang chủ dùng, trang chi tiết thì không. */
  eyebrow?: string
  subtitle?: string
  products: ProductCardItem[]
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  viewAllTo?: string
  /** Chèn giữa tiêu đề và lưới — mục "Tất cả sản phẩm" dùng cho hàng lọc brand. */
  filters?: ReactNode
  /** Mục có bộ lọc riêng thì đừng biến mất khi rỗng — người dùng còn phải chọn lại. */
  hideWhenEmpty?: boolean
}

/**
 * Không tự bọc Container: chỗ gọi quyết định bề ngang (trang chủ có cột banner
 * kẹp hai bên, trang chi tiết thì nằm sẵn trong Container của trang).
 */
export default function ProductSection({
  title,
  eyebrow,
  subtitle,
  products,
  isLoading = false,
  isError = false,
  onRetry,
  viewAllTo = '/san-pham',
  filters,
  hideWhenEmpty = true,
}: ProductSectionProps) {
  // Rỗng thì ẩn hẳn, đừng để tiêu đề trơ ra. Nhưng lỗi thì PHẢI hiện: trước đây
  // API chết là cả trang chủ trắng trơn mà không nói gì.
  if (hideWhenEmpty && !isLoading && !isError && products.length === 0) return null

  return (
    <Box component="section" sx={{ py: 4 }}>
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} viewAllTo={viewAllTo} />

      {filters}

      <ProductGrid products={products} isLoading={isLoading} isError={isError} onRetry={onRetry} skeletonCount={8} />
    </Box>
  )
}
```

- [ ] **Step 3: Thêm tiêu đề vào `BrandStrip.tsx`**

Thêm import sau `import BrandPill …`:

```tsx
import SectionHeading from './SectionHeading'
```

Ngay sau dòng `if (!isPending && brands.length === 0) return null` thêm:

```tsx

  // Tiêu đề nằm trong component để ẩn cùng dải khi không có hãng nào
  const heading = <SectionHeading eyebrow="Thương hiệu" title="Hãng bạn tin dùng" />
```

Bọc cả 3 nhánh `return` bằng fragment, có `{heading}` đứng đầu:
- Nhánh `isPending`: `return (<>{heading}<Box sx={{ display: 'flex', … }}>…</Box></>)`
- Nhánh `reduceMotion`: `return (<>{heading}<ScrollRow …>…</ScrollRow></>)`
- Nhánh dải chạy: `return (<>{heading}<Box ref={frameRef} …>…</Box></>)`

Không đổi gì bên trong ba khối đó.

- [ ] **Step 4: Truyền `eyebrow` trong `AllProductsSection.tsx`**

Trong `<ProductSection`, thêm prop ngay trên `title="Tất cả sản phẩm"`:

```tsx
        eyebrow="Tất cả"
```

- [ ] **Step 5: Truyền `eyebrow` trong `HomePage.tsx`**

Thêm `eyebrow="Nổi bật"` vào `ProductSection` "Sản phẩm nổi bật" và `eyebrow="Mới về"` vào `ProductSection` "Hàng mới về", mỗi prop đặt ngay trên `title=`.

- [ ] **Step 6: Build + lint**

Run: `npm run build` → Expected: `✓ built`.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.

- [ ] **Step 7: Xem trong browser**: các khối trang chủ có chữ nhỏ màu xanh cùng "Xem tất cả →". Mở 1 trang chi tiết sản phẩm, khối "Sản phẩm liên quan" có kiểu tiêu đề mới nhưng không có chữ xanh.

- [ ] **Step 8: Commit**

```bash
git add src/components/Home/SectionHeading.tsx src/components/Home/ProductSection.tsx src/components/Home/BrandStrip.tsx src/components/Home/AllProductsSection.tsx src/pages/Home/HomePage.tsx
git commit -m "✨: Thêm SectionHeading — tiêu đề khối kiểu mới cho trang chủ"
```

---

### Task 3: Hero tối phủ rộng + Cam kết đè mép dưới

**Files:**
- Rewrite: `src/components/Home/HeroPhones.tsx`
- Rewrite: `src/components/Home/TrustBadges.tsx`
- Modify: `src/pages/Home/HomePage.tsx`

**Interfaces:**
- Consumes: `enterAnimation` (Task 1)
- Produces: `HeroPhones({ products, isPending })` và `HERO_COUNT = 3` (không đổi so với trước). `TrustBadges()` tự bọc `Container` và có `mt` âm.

- [ ] **Step 1: Viết lại `src/components/Home/HeroPhones.tsx`**

```tsx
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
import { enterAnimation } from '../../config/motion'

/** Máy giữa rộng tới 240px, xin Cloudinary bản 2x cho màn retina. */
const THUMB_WIDTH = 480

/** Số máy khoe trong hero. HomePage cắt danh sách theo đúng con số này. */
export const HERO_COUNT = 3

const HEADLINE = 'Chọn điện thoại đúng chiếc bạn cần'
const WORD_STAGGER_MS = 80
/** Trễ trồi lên theo vị trí trái / giữa / phải — máy giữa lên trước. */
const RISE_DELAY_MS = [500, 350, 650]
const PHONE_FLEX = { raised: '0 1 240px', normal: '0 1 200px' } as const

interface HeroPhonesProps {
  /** Tối đa 3 máy nổi bật mới nhất — HomePage cắt sẵn từ danh sách featured. */
  products: ProductCardItem[]
  isPending: boolean
}

interface PhoneCardProps {
  product: ProductCardItem
  raised: boolean
  delayMs: number
}

/**
 * Card rút gọn dùng riêng cho hero: không có nút yêu thích / so sánh / thêm giỏ
 * như ProductCard, vì hero là chỗ dẫn dụ bấm vào xem chứ không phải chỗ thao tác.
 */
function PhoneCard({ product, raised, delayMs }: PhoneCardProps) {
  const price = getDisplayPrice(product)
  const coverUrl = getCoverImageUrl(product)

  return (
    <Box
      component={RouterLink}
      to={`/san-pham/${product.slug}`}
      sx={{
        flex: raised ? PHONE_FLEX.raised : PHONE_FLEX.normal,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        p: { xs: 1, md: 1.5 },
        borderRadius: { xs: 3, md: 4 },
        color: '#fff',
        textDecoration: 'none',
        bgcolor: 'rgba(255,255,255,.06)',
        border: '1px solid rgba(255,255,255,.12)',
        boxShadow: `0 0 ${raised ? 48 : 28}px ${alpha(BRAND.teal, raised ? 0.35 : 0.2)}`,
        transition: 'transform .3s, box-shadow .3s',
        ...enterAnimation('mv-rise-in', 800, delayMs),
        '&:hover, &:focus-visible': {
          transform: 'translateY(-8px)',
          boxShadow: `0 0 64px ${alpha(BRAND.teal, 0.5)}`,
        },
        '&:hover .hero-phone-info, &:focus-visible .hero-phone-info': { opacity: 1, transform: 'none' },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          aspectRatio: '1 / 1',
          bgcolor: '#fff',
          borderRadius: { xs: 2, md: 3 },
          overflow: 'hidden',
        }}
      >
        {coverUrl ? (
          <Box
            component="img"
            src={cloudinaryThumb(coverUrl, THUMB_WIDTH)}
            alt={product.name}
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        ) : (
          <ImageNotSupportedOutlinedIcon
            sx={{ position: 'absolute', inset: 0, m: 'auto', fontSize: 40, color: 'text.disabled' }}
          />
        )}
      </Box>

      <Box
        className="hero-phone-info"
        sx={{
          mt: 1,
          textAlign: 'left',
          transition: 'opacity .3s, transform .3s',
          // Máy có chuột: giấu tới khi hover/tab tới cho hero thoáng. Màn cảm ứng
          // không hover được nên luôn hiện.
          '@media (hover: hover)': { opacity: 0, transform: 'translateY(8px)' },
        }}
      >
        <Typography variant="caption" sx={{ color: 'grey.400', fontWeight: 700 }}>
          {product.brand.name}
        </Typography>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: 12, md: 14 },
            lineHeight: 1.35,
            minHeight: '2.7em',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </Typography>
        {price && (
          <Typography sx={{ fontWeight: 800, color: BRAND.teal, fontSize: { xs: 13, md: 15 }, mt: 0.25 }}>
            {formatVND(price.salePrice)}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

/**
 * Hero trang chủ phong cách tối: lời giới thiệu ở giữa, 3 máy nổi bật đứng
 * dưới có ánh sáng xanh. Phủ rộng hết màn hình nên HomePage đặt ngoài Container.
 *
 * Ba máy lấy từ danh sách featured (endpoint đã sắp mới nhất trước). BE không
 * trả `category` ở /products/featured nên không lọc được riêng điện thoại —
 * cửa hàng bán điện thoại là chính nên lấy nguyên top 3 featured.
 */
export default function HeroPhones({ products, isPending }: HeroPhonesProps) {
  const showPhones = isPending || products.length > 0
  // Máy nổi bật nhất (đầu danh sách) đứng giữa, hai máy sau đứng hai bên
  const ordered = products.length === HERO_COUNT ? [products[1], products[0], products[2]] : products

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        textAlign: 'center',
        background: `linear-gradient(180deg, ${BRAND.ink} 0%, #191f24 100%)`,
        pt: { xs: 6, md: 9 },
        // Chừa chỗ cho TrustBadges kéo ngược lên đè mép dưới
        pb: { xs: 8, md: 10 },
      }}
    >
      {/* Ánh sáng tách thành lớp riêng để animate mà không kéo theo chữ */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          transformOrigin: '50% 0',
          background: `radial-gradient(60% 55% at 50% 0%, ${alpha(BRAND.teal, 0.35)} 0%, transparent 70%)`,
          ...enterAnimation('mv-glow-in', 1400, 300),
        }}
      />

      <Container sx={{ position: 'relative' }}>
        <Typography
          variant="overline"
          sx={{ display: 'block', color: BRAND.teal, fontWeight: 800, letterSpacing: 2, ...enterAnimation('mv-fade-up', 500) }}
        >
          Điện thoại chính hãng
        </Typography>

        {/* Tách từng chữ để hiện lần lượt. Khoảng trắng giữ là text thật nên
            trình đọc màn hình vẫn đọc liền một câu */}
        <Typography
          variant="h3"
          component="h1"
          sx={{ fontWeight: 800, fontSize: { xs: 32, sm: 44, md: 56 }, lineHeight: 1.1, mt: 1, mx: 'auto', maxWidth: 760 }}
        >
          {HEADLINE.split(' ').map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <Box
                component="span"
                sx={{ display: 'inline-block', ...enterAnimation('mv-fade-up', 600, i * WORD_STAGGER_MS) }}
              >
                {word}
              </Box>
            </Fragment>
          ))}
        </Typography>

        <Box sx={enterAnimation('mv-fade-up', 600, 450)}>
          <Typography sx={{ mt: 2.5, mx: 'auto', maxWidth: 520, color: 'grey.400', lineHeight: 1.7 }}>
            Máy nguyên seal, bảo hành đầy đủ và đổi trả trong 7 ngày nếu lỗi nhà sản xuất. Giá từng
            phiên bản dung lượng, màu sắc hiện rõ trước khi đặt.
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 3.5 }}>
            <Button
              component={RouterLink}
              to="/san-pham"
              variant="contained"
              color="primary"
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{ borderRadius: 999, px: 3 }}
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
                color: '#fff',
                borderColor: 'rgba(255,255,255,.35)',
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' },
              }}
            >
              Hàng mới về
            </Button>
          </Box>
        </Box>

        {showPhones && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-end',
              gap: { xs: 1.25, md: 3 },
              mt: { xs: 5, md: 7 },
            }}
          >
            {isPending
              ? RISE_DELAY_MS.map((_, i) => (
                  <Skeleton
                    key={i}
                    variant="rounded"
                    sx={{
                      flex: i === 1 ? PHONE_FLEX.raised : PHONE_FLEX.normal,
                      aspectRatio: '3 / 4',
                      borderRadius: 4,
                      bgcolor: 'rgba(255,255,255,.08)',
                    }}
                  />
                ))
              : ordered.map((product, i) => (
                  <PhoneCard
                    key={product.id}
                    product={product}
                    raised={product.id === products[0].id}
                    delayMs={RISE_DELAY_MS[i]}
                  />
                ))}
          </Box>
        )}
      </Container>
    </Box>
  )
}
```

- [ ] **Step 2: Viết lại `src/components/Home/TrustBadges.tsx`**

```tsx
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

const ITEMS = [
  { icon: LocalShippingRoundedIcon, title: 'Miễn phí vận chuyển', subtitle: 'Cho đơn từ 500.000₫' },
  { icon: VerifiedRoundedIcon, title: 'Hàng chính hãng 100%', subtitle: 'Cam kết nguồn gốc rõ ràng' },
  { icon: AutorenewRoundedIcon, title: 'Đổi trả trong 7 ngày', subtitle: 'Miễn phí đổi trả lỗi NSX' },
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
```

- [ ] **Step 3: Sửa phần đầu `HomePage.tsx`**

Thay khối từ comment `// Bề ngang do TRANG quyết định…` tới hết `<TrustBadges />` bằng:

```tsx
  // Bề ngang do TRANG quyết định, không phải từng khối. Hai ngoại lệ: hero phủ
  // rộng hết màn hình, và TrustBadges tự bọc Container để kéo ngược lên đè mép
  // dưới hero.
  return (
    <Box sx={{ pb: 6 }}>
      <HeroPhones products={featuredProducts.slice(0, HERO_COUNT)} isPending={featured.isPending} />
      <TrustBadges />

      <Container sx={{ pt: 2 }}>
        {/* Banner HERO của admin không còn chỗ trong hero nữa nên xuống thành dải ngang */}
        <BannerStrip position="HERO" width={FULL_WIDTH} />
        <Reveal>
          <Box sx={{ py: 4 }}>
            <BrandStrip />
          </Box>
        </Reveal>
      </Container>
```

(Phần `<BannerRails>` trở xuống giữ nguyên như sau Task 2.)

- [ ] **Step 4: Build + lint**

Run: `npm run build` → Expected: `✓ built`.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.

- [ ] **Step 5: Xem trong browser** ở desktop 1280 và mobile 375: hero tối phủ rộng, tiêu đề hiện lần lượt từng chữ, 3 máy trồi lên (máy giữa trước), ánh sáng lan ra, 4 thẻ Cam kết đè mép dưới hero. Desktop: hover máy thì máy nhấc lên và hiện tên, giá. Mobile: tên và giá luôn hiện, 3 máy nằm vừa một hàng.

- [ ] **Step 6: Commit**

```bash
git add src/components/Home/HeroPhones.tsx src/components/Home/TrustBadges.tsx src/pages/Home/HomePage.tsx
git commit -m "✨: Làm lại hero trang chủ phong cách tối kèm hiệu ứng xuất hiện"
```

---

### Task 4: Khối Danh mục + Tầm giá

**Files:**
- Create: `src/components/Home/CategorySection.tsx`
- Create: `src/components/Home/PriceRangeSection.tsx`
- Modify: `src/pages/Home/HomePage.tsx`

**Interfaces:**
- Consumes: `SectionHeading` (Task 2), `useCategories()` → `{ categories: Category[] }`, `PRICE_RANGES: PriceRange[]`, `cloudinaryThumb(url, width)`
- Produces: `CategorySection()`, `PriceRangeSection()`, không có props

- [ ] **Step 1: Tạo `src/components/Home/CategorySection.tsx`**

```tsx
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import SectionHeading from './SectionHeading'
import { useCategories } from '../../hooks/useCategories'
import { cloudinaryThumb } from '../../services/Product/productHelpers'
import { BRAND } from '../../config/brand'

/** Vừa một hàng desktop; muốn xem hết thì đã có menu danh mục ở Header. */
const MAX_CATEGORIES = 6
/** Ô ảnh ~120px, xin bản 2x. */
const THUMB_WIDTH = 240

/**
 * Lối vào theo danh mục cấp 1. Cùng queryKey với Header nên không phát sinh
 * request. Khối điều hướng phụ: đang tải, lỗi hay rỗng đều ẩn hẳn chứ không
 * chiếm chỗ bằng skeleton.
 */
export default function CategorySection() {
  const { categories } = useCategories()
  // Cấp con đã có trong trang của danh mục cha
  const topLevel = categories.filter((category) => category.parentId === null).slice(0, MAX_CATEGORIES)

  if (topLevel.length === 0) return null

  return (
    <Box component="section" sx={{ py: 4 }}>
      <SectionHeading eyebrow="Danh mục" title="Mua theo danh mục" viewAllTo="/san-pham" />

      <Box
        data-stagger
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(6, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {topLevel.map((category) => (
          <Box
            key={category.id}
            component={RouterLink}
            to={`/danh-muc/${category.slug}`}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              p: { xs: 1.5, md: 2 },
              bgcolor: '#fff',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              color: 'text.primary',
              textDecoration: 'none',
              transition: 'border-color .2s, box-shadow .2s',
              '&:hover, &:focus-visible': { borderColor: 'primary.main', boxShadow: 4 },
              '&:hover img, &:focus-visible img': { transform: 'scale(1.06)' },
            }}
          >
            <Box
              sx={{
                width: '100%',
                aspectRatio: '1 / 1',
                display: 'grid',
                placeItems: 'center',
                bgcolor: BRAND.paper,
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              {category.imageUrl ? (
                // Tên đã nằm ngay dưới ảnh nên ảnh chỉ để trang trí
                <Box
                  component="img"
                  src={cloudinaryThumb(category.imageUrl, THUMB_WIDTH)}
                  alt=""
                  loading="lazy"
                  sx={{ width: '80%', height: '80%', objectFit: 'contain', transition: 'transform .3s' }}
                />
              ) : (
                <CategoryRoundedIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
              )}
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'center' }}>
              {category.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
```

- [ ] **Step 2: Tạo `src/components/Home/PriceRangeSection.tsx`**

```tsx
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import SectionHeading from './SectionHeading'
import { PRICE_RANGES } from '../../config/priceRanges'
import { BRAND } from '../../config/brand'

/**
 * Khối tối thứ 2 của trang để tạo nhịp sáng/tối sau hero. Nằm trong BannerRails
 * nên là panel bo góc chứ không phủ rộng. Dữ liệu tĩnh, không gọi API — trang
 * danh sách đọc `?price=` theo đúng id trong PRICE_RANGES.
 */
export default function PriceRangeSection() {
  return (
    <Box
      component="section"
      sx={{
        my: 4,
        p: { xs: 2.5, md: 4 },
        borderRadius: 4,
        color: '#fff',
        bgcolor: BRAND.ink,
        backgroundImage: `radial-gradient(70% 90% at 100% 0%, ${alpha(BRAND.teal, 0.3)} 0%, transparent 60%)`,
      }}
    >
      <SectionHeading dark eyebrow="Tầm giá" title="Mua theo ngân sách" subtitle="Chọn khoảng giá, xem ngay máy phù hợp" />

      <Box
        data-stagger
        sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' }, gap: 1.5 }}
      >
        {PRICE_RANGES.map((range) => (
          <Box
            key={range.id}
            component={RouterLink}
            to={`/san-pham?price=${range.id}`}
            sx={{
              py: 2,
              px: 1.5,
              textAlign: 'center',
              borderRadius: 3,
              color: '#fff',
              textDecoration: 'none',
              border: '1px solid rgba(255,255,255,.18)',
              bgcolor: 'rgba(255,255,255,.04)',
              transition: 'border-color .2s, background-color .2s, box-shadow .2s',
              // 5 ô trên lưới 2 cột: ô cuối trải hết hàng thay vì đứng lẻ
              '&:last-child': { gridColumn: { xs: 'span 2', sm: 'auto' } },
              '&:hover, &:focus-visible': {
                borderColor: BRAND.teal,
                bgcolor: alpha(BRAND.teal, 0.12),
                boxShadow: `0 0 24px ${alpha(BRAND.teal, 0.35)}`,
              },
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>{range.label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
```

- [ ] **Step 3: Gắn vào `HomePage.tsx`**

Thêm 2 import sau `import BrandStrip …`:

```tsx
import CategorySection from '../../components/Home/CategorySection'
import PriceRangeSection from '../../components/Home/PriceRangeSection'
```

Trong `<Container sx={{ pt: 2 }}>`, ngay sau `</Reveal>` của BrandStrip thêm:

```tsx
        <Reveal>
          <CategorySection />
        </Reveal>
```

Trong `<BannerRails>`, chèn khối Tầm giá **giữa** "Sản phẩm nổi bật" và "Hàng mới về", đồng thời chuyển `<BannerStrip position="HORIZONTAL" …/>` xuống **sau** "Hàng mới về":

```tsx
        <Reveal>
          <PriceRangeSection />
        </Reveal>
```

Thứ tự trong rails sau bước này: Nổi bật → Tầm giá → Mới về → Banner HORIZONTAL → Tất cả sản phẩm.

- [ ] **Step 4: Build + lint**

Run: `npm run build` → Expected: `✓ built`.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.

- [ ] **Step 5: Xem trong browser**: khối danh mục hiện ảnh và tên, các ô hiện lần lượt, bấm "Điện thoại" thì sang `/danh-muc/dien-thoai`. Khối tầm giá nền tối, hover thì viền sáng xanh, bấm "Dưới 5 triệu" thì sang `/san-pham?price=under-5` và bộ lọc giá đã được chọn. Ở mobile 375, ô "Trên 30 triệu" trải hết hàng.

- [ ] **Step 6: Commit**

```bash
git add src/components/Home/CategorySection.tsx src/components/Home/PriceRangeSection.tsx src/pages/Home/HomePage.tsx
git commit -m "🎉: Thêm khối Mua theo danh mục và Mua theo ngân sách ở trang chủ"
```

---

### Task 5: Khối Theo nhu cầu (tag) + Tin tức

**Files:**
- Create: `src/components/Home/TagSection.tsx`
- Create: `src/components/Home/BlogSection.tsx`
- Modify: `src/pages/Home/HomePage.tsx` (viết lại toàn bộ, bản cuối)

**Interfaces:**
- Consumes: `ProductSection` với `eyebrow` (Task 2), `SectionHeading` (Task 2), `getTags`/`tagKeys.list` → `{ tags: TagWithCount[] }`, `getProducts`/`productKeys.list`, `PostCard({ post })`, `POSTS: Post[]`
- Produces: `TagSection()`, `BlogSection()`, không có props

- [ ] **Step 1: Tạo `src/components/Home/TagSection.tsx`**

```tsx
import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import ProductSection from './ProductSection'
import { getTags, tagKeys } from '../../services/Tag/TagService'
import { getProducts, productKeys } from '../../services/Product/ProductService'
import type { ProductListQuery } from '../../services/Product/ProductTypes'

const MAX_TABS = 4
const PAGE_LIMIT = 8

/**
 * Tab theo tag có nhiều máy nhất, lọc TẠI CHỖ như mục "Tất cả sản phẩm":
 * tag đang chọn là state cục bộ, ai muốn link chia sẻ thì bấm "Xem tất cả".
 */
export default function TagSection() {
  const tagsQuery = useQuery({ queryKey: tagKeys.list, queryFn: getTags })
  // Tag chưa gắn máy nào thì bỏ — bấm vào chỉ ra một lưới rỗng
  const tags = (tagsQuery.data?.tags ?? [])
    .filter((tag) => tag._count.productTags > 0)
    .sort((a, b) => b._count.productTags - a._count.productTags)
    .slice(0, MAX_TABS)

  const [selected, setSelected] = useState('')
  // Chưa bấm tab nào thì lấy tag đầu — suy ra lúc render, khỏi setState trong effect khi tags về
  const activeSlug = selected || tags[0]?.slug || ''

  const query: ProductListQuery = { limit: PAGE_LIMIT, tag: activeSlug }
  const products = useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
    enabled: activeSlug !== '',
    // Đổi tab thì giữ lưới cũ mờ đi thay vì đập về 8 skeleton
    placeholderData: keepPreviousData,
  })

  // Khối điều hướng phụ: lỗi hay chưa có tag nào thì ẩn hẳn
  if (tags.length === 0) return null

  return (
    <Box sx={{ opacity: products.isPlaceholderData ? 0.6 : 1, transition: 'opacity .2s' }}>
      <ProductSection
        eyebrow="Theo nhu cầu"
        title="Chọn theo nhu cầu"
        products={products.data?.products ?? []}
        isLoading={products.isPending}
        isError={products.isError}
        onRetry={() => products.refetch()}
        viewAllTo={`/san-pham?tag=${activeSlug}`}
        hideWhenEmpty={false}
        filters={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
            {tags.map((tag) => {
              const active = tag.slug === activeSlug
              return (
                <Chip
                  key={tag.id}
                  label={tag.name}
                  clickable
                  onClick={() => setSelected(tag.slug)}
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  aria-pressed={active}
                  sx={{ fontWeight: 700 }}
                />
              )
            })}
          </Box>
        }
      />
    </Box>
  )
}
```

- [ ] **Step 2: Tạo `src/components/Home/BlogSection.tsx`**

```tsx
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
```

- [ ] **Step 3: Viết lại `src/pages/Home/HomePage.tsx` (bản cuối)**

```tsx
import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import HeroPhones, { HERO_COUNT } from '../../components/Home/HeroPhones'
import TrustBadges from '../../components/Home/TrustBadges'
import BannerStrip from '../../components/Home/BannerStrip'
import BrandStrip from '../../components/Home/BrandStrip'
import CategorySection from '../../components/Home/CategorySection'
import BannerRails from '../../components/Home/BannerRails'
import ProductSection from '../../components/Home/ProductSection'
import PriceRangeSection from '../../components/Home/PriceRangeSection'
import TagSection from '../../components/Home/TagSection'
import AllProductsSection from '../../components/Home/AllProductsSection'
import BlogSection from '../../components/Home/BlogSection'
import Reveal from '../../components/common/Reveal'
import { getFeaturedProducts, getProducts, productKeys } from '../../services/Product/ProductService'

const NEWEST_QUERY = { limit: 8, sort: 'newest' } as const

/** Bề rộng cột nội dung ở màn hình lớn nhất — để xin ảnh banner vừa đủ. */
const FULL_WIDTH = 1152
const RAILED_WIDTH = 800

export default function HomePage() {
  const featured = useQuery({ queryKey: productKeys.featured, queryFn: getFeaturedProducts })
  const newest = useQuery({
    queryKey: productKeys.list(NEWEST_QUERY),
    queryFn: () => getProducts(NEWEST_QUERY),
  })

  const featuredProducts = featured.data?.products ?? []

  // Bề ngang do TRANG quyết định, không phải từng khối. Hai ngoại lệ: hero phủ
  // rộng hết màn hình, và TrustBadges tự bọc Container để kéo ngược lên đè mép
  // dưới hero.
  return (
    <Box sx={{ pb: 6 }}>
      <HeroPhones products={featuredProducts.slice(0, HERO_COUNT)} isPending={featured.isPending} />
      <TrustBadges />

      <Container sx={{ pt: 2 }}>
        {/* Banner HERO của admin không còn chỗ trong hero nữa nên xuống thành dải ngang */}
        <BannerStrip position="HERO" width={FULL_WIDTH} />
        <Reveal>
          <Box sx={{ py: 4 }}>
            <BrandStrip />
          </Box>
        </Reveal>
        <Reveal>
          <CategorySection />
        </Reveal>
      </Container>

      {/* Từ đây trở xuống có cột banner LEFT/RIGHT kẹp hai bên nếu admin tạo */}
      <BannerRails>
        <Reveal>
          <ProductSection
            eyebrow="Nổi bật"
            title="Sản phẩm nổi bật"
            subtitle="Được yêu thích nhất tuần này"
            products={featuredProducts}
            isLoading={featured.isPending}
            isError={featured.isError}
            onRetry={() => featured.refetch()}
          />
        </Reveal>

        <Reveal>
          <PriceRangeSection />
        </Reveal>

        {/* BE chưa lưu soldCount nên không xếp được "bán chạy" — dùng hàng mới về thay */}
        <Reveal>
          <ProductSection
            eyebrow="Mới về"
            title="Hàng mới về"
            subtitle="Vừa lên kệ tại Mobivexa"
            products={newest.data?.products ?? []}
            isLoading={newest.isPending}
            isError={newest.isError}
            onRetry={() => newest.refetch()}
            viewAllTo="/san-pham?sort=newest"
          />
        </Reveal>

        <BannerStrip position="HORIZONTAL" width={RAILED_WIDTH} />

        <Reveal>
          <TagSection />
        </Reveal>

        <Reveal>
          <AllProductsSection />
        </Reveal>
      </BannerRails>

      <Container>
        <Reveal>
          <BlogSection />
        </Reveal>
      </Container>
    </Box>
  )
}
```

- [ ] **Step 4: Build + lint**

Run: `npm run build` → Expected: `✓ built`.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.

- [ ] **Step 5: Xem trong browser**: khối "Chọn theo nhu cầu" có tab "giảm 50%" (dữ liệu hiện chỉ có 1 tag, 1 sản phẩm), "Xem tất cả" dẫn sang `/san-pham?tag=giam-50`. Khối tin tức hiện 3 bài mới nhất, bấm vào thì mở `/tin-tuc/:slug`.

- [ ] **Step 6: Commit**

```bash
git add src/components/Home/TagSection.tsx src/components/Home/BlogSection.tsx src/pages/Home/HomePage.tsx
git commit -m "🎉: Thêm khối Chọn theo nhu cầu và Tin mới ở trang chủ"
```

---

### Task 6: Kiểm tra tổng thể

**Files:**
- Create: `.claude/launch.json` (đã nằm trong `.gitignore`, không commit)

- [ ] **Step 1: Tạo `.claude/launch.json` để browser pane chạy dev server**

```json
{
  "version": "0.0.1",
  "configurations": [
    { "name": "web", "runtimeExecutable": "npm", "runtimeArgs": ["run", "dev"], "port": 5001 }
  ]
}
```

- [ ] **Step 2: Desktop 1280**: tải lại trang chủ, xem đủ 12 khối theo đúng thứ tự trong spec Mục 1. Hero chạy đúng thứ tự thời gian trong spec Mục 3. Cuộn xuống, mỗi khối hiện 1 lần. Đổi hãng ở "Tất cả sản phẩm" thì lưới mờ rồi hiện, không chạy lại hiệu ứng lần lượt. Console không có lỗi.

- [ ] **Step 3: Mobile 375**: không có thanh cuộn ngang. 3 máy nằm vừa 1 hàng, tên và giá luôn hiện. Cam kết xếp 2×2. Danh mục 3 cột. Tầm giá 2 cột, ô cuối trải hết hàng. Tin tức 1 cột.

- [ ] **Step 4: Reduced motion**: giả lập `prefers-reduced-motion: reduce` (Playwright `browser_emulate_media`, hoặc DevTools Rendering). Tải lại trang: không có chuyển động, mọi khối hiện ngay, dải thương hiệu đổi sang dạng cuộn tay.

- [ ] **Step 5: Kiểm lần cuối**

Run: `npm run build` → Expected: `✓ built`.
Run: `npm run lint` → Expected: `0 errors, 3 warnings`.
Run: `git status --short` → Expected: sạch (`.claude/` đã được ignore).
