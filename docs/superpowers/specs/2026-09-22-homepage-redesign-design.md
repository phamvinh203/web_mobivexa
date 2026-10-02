# Thiết kế lại trang chủ + animation

- **Ngày:** 2026-09-22
- **Phạm vi:** trang `/` (`src/pages/Home/HomePage.tsx`) và các component trong `src/components/Home/`
- **Quyết định đã chốt:**
  - Phong cách **A — tối, sang trọng** (hero tối phủ rộng, máy đặt giữa có hiệu ứng ánh sáng, nhiều khoảng trống)
  - Chuyển động **mức 2 — vừa phải**
  - Làm bằng **CSS keyframes + component `<Reveal>`** (IntersectionObserver), **không thêm thư viện**
  - Thêm 4 khối mới: Danh mục, Tầm giá, Theo nhu cầu (tag), Tin tức

## 1. Bố cục trang (từ trên xuống)

| # | Khối | Trạng thái | Nguồn dữ liệu | Link |
|---|------|-----------|---------------|------|
| 1 | Hero tối phủ rộng: tiêu đề ở giữa, 2 nút, 3 máy nổi bật đặt ở giữa có ánh sáng | Làm lại | `getFeaturedProducts` (3 máy đầu) | `/san-pham`, `/san-pham?sort=newest`, `/san-pham/:slug` |
| 2 | Cam kết: 4 thẻ trắng nằm đè lên mép dưới hero | Làm lại | tĩnh | — |
| 3 | Banner HERO của admin | Giữ | `useBanners` | theo banner |
| 4 | Thương hiệu: dải logo tự chạy, thêm tiêu đề kiểu mới | Giữ | `useBrands` | như hiện tại |
| 5 | **Mua theo danh mục**: tối đa 6 danh mục cấp 1 | Mới | `useCategories()`, lọc `parentId === null` | `/danh-muc/:slug` |
| 6 | Sản phẩm nổi bật | Giữ | `getFeaturedProducts` | `/san-pham` |
| 7 | **Mua theo ngân sách**: khối tối, 5 tầm giá | Mới | `PRICE_RANGES` (tĩnh) | `/san-pham?price=:id` |
| 8 | Hàng mới về | Giữ | `getProducts({ sort: 'newest', limit: 8 })` | `/san-pham?sort=newest` |
| 9 | Banner HORIZONTAL | Giữ | `useBanners` | theo banner |
| 10 | **Chọn theo nhu cầu**: tab 4 tag có nhiều sản phẩm nhất, lưới 8 máy | Mới | `getTags` + `getProducts({ tag, limit: 8 })` | `/san-pham?tag=:slug` |
| 11 | Tất cả sản phẩm (lọc theo hãng) | Giữ | như hiện tại | như hiện tại |
| 12 | **Tin mới từ Mobivexa**: 3 bài mới nhất | Mới | `POSTS` (mock), sắp theo `date` giảm dần | `/tin-tuc/:slug` |

- Cột banner LEFT/RIGHT (`BannerRails`) vẫn kẹp hai bên từ khối 6 đến khối 11.
- Khối tối thứ 2 (Tầm giá) nằm giữa trang để tạo nhịp sáng/tối, nằm trong rails nên dùng panel bo góc thay vì phủ rộng.
- Mọi khối dùng chung `SectionHeading`: chữ nhỏ màu xanh (eyebrow), tiêu đề lớn, "Xem tất cả →" bên phải.

## 2. Cấu trúc code

### Dùng lại (không viết mới)

- `useCategories()`, `PostCard`, `ProductSection`, `ProductGrid`, `PRICE_RANGES`, `cloudinaryThumb`
- Pattern "hàng chip lọc + `keepPreviousData` + lưới mờ khi đổi" của `AllProductsSection`, dùng cho khối tag

### File mới

| File | Trách nhiệm |
|------|-------------|
| `src/components/common/Reveal.tsx` | Bọc một khối: IntersectionObserver phát hiện khi khối vào màn hình thì gắn `data-inview`, CSS chạy `fadeUp`. Chạy 1 lần rồi `disconnect`. Con có `[data-stagger] > *` thì hiện lần lượt |
| `src/components/Home/SectionHeading.tsx` | Tiêu đề khối: `eyebrow`, `title`, `subtitle?`, `viewAllTo?` |
| `src/components/Home/CategorySection.tsx` | Lưới tối đa 6 danh mục cấp 1 (ảnh `imageUrl` hoặc icon thay thế, kèm tên) |
| `src/components/Home/PriceRangeSection.tsx` | Panel tối gồm 5 ô tầm giá, không gọi API |
| `src/components/Home/TagSection.tsx` | Tab 4 tag có `_count.productTags` lớn nhất (bỏ tag có 0 sản phẩm) và lưới 8 máy qua `ProductSection` |
| `src/components/Home/BlogSection.tsx` | 3 `PostCard` mới nhất |

### File sửa

| File | Thay đổi |
|------|----------|
| `src/components/Home/HeroPhones.tsx` | Viết lại theo phong cách A. Tiêu đề tách từng chữ thành `<span>` (giữ khoảng trắng thật để trình đọc màn hình đọc đúng). Máy giữa to hơn. Hover desktop: nhấc máy, tên và giá trượt lên. Mobile: tên và giá luôn hiện dưới máy |
| `src/components/Home/TrustBadges.tsx` | 4 thẻ trắng, `mt` âm để nằm đè mép dưới hero, hiện lần lượt |
| `src/components/Home/ProductSection.tsx` | Dùng `SectionHeading`, thêm prop `eyebrow?`. Khối "Sản phẩm liên quan" ở trang chi tiết cũng đổi theo kiểu tiêu đề mới (không có animation) |
| `src/components/Product/ProductGrid.tsx` | Gắn `data-stagger` lên lưới. Thuộc tính này chỉ có tác dụng khi nằm trong `<Reveal>`, các trang khác không đổi |
| `src/components/Home/BrandStrip.tsx` | Thêm `SectionHeading`, phần dải logo giữ nguyên |
| `src/pages/Home/HomePage.tsx` | Xếp lại thứ tự theo Mục 1, hero đưa ra ngoài `Container` để phủ rộng, bọc các khối bằng `<Reveal>` |
| `src/index.css` | Thêm `@keyframes fadeUp`, `riseIn`, `glowIn` dùng chung |

## 3. Animation (mức 2)

### Hero — chạy khi vào trang

| Thời điểm | Chuyển động |
|-----------|-------------|
| 0s | Eyebrow `fadeUp` 0.5s |
| 0 – 0.4s | Tiêu đề hiện lần lượt từng chữ (`fadeUp` 0.6s, `cubic-bezier(.2,.7,.2,1)`, mỗi chữ cách nhau 80ms) |
| 0.3s | Ánh sáng `glowIn` 1.4s |
| 0.35s / 0.5s / 0.65s | 3 máy `riseIn` 0.8s: máy giữa lên trước, rồi trái, rồi phải |
| 0.45s | Mô tả và 2 nút `fadeUp` |
| 0.9s | 4 thẻ Cam kết `fadeUp`, cách nhau 80ms |

Hover máy (desktop): `translateY(-8px)`, ánh sáng đậm hơn, tên và giá trượt lên. Khi đang chờ dữ liệu thì hiện skeleton, dữ liệu về thì máy mới mount nên `riseIn` tự chạy.

### Các khối khi cuộn tới — `<Reveal>`

- Cả khối `fadeUp` 0.6s, trượt lên 24px, kích hoạt khi khoảng 15% khối vào màn hình
- Con trong `[data-stagger]` cách nhau 60ms, **tối đa 8 bước** (con thứ 9 trở đi dùng chung độ trễ của bước 8)
- Chạy **1 lần**, cuộn ngược lên không chạy lại
- Hover: ảnh danh mục `scale(1.06)`, ô tầm giá có viền xanh sáng. Card sản phẩm giữ hover hiện tại
- Đổi tab ở khối tag thì lưới mờ đi (`isPlaceholderData`), không chạy lại hiệu ứng lần lượt

### Khả năng tiếp cận và hiệu năng

- Trạng thái ẩn ban đầu và mọi animation lúc xuất hiện chỉ nằm trong `@media (prefers-reduced-motion: no-preference)`. Người dùng đã bật reduce motion thấy nội dung ngay
- Trình duyệt không có `IntersectionObserver` thì coi như đã vào màn hình
- Chỉ animate `transform` và `opacity`, không có animation lặp vô hạn

## 4. Lỗi và dữ liệu rỗng

| Khối | Lỗi | Rỗng |
|------|-----|------|
| Hero | Chỉ hiện phần chữ | Chỉ hiện phần chữ (như hiện tại) |
| Nổi bật / Mới về / Theo nhu cầu / Tất cả | `QueryErrorAlert` + nút "Thử lại" (có sẵn trong `ProductGrid`) | Ẩn khối, riêng "Tất cả" vẫn hiện vì có bộ lọc |
| Danh mục / Tag | Ẩn khối | Ẩn khối |
| Tầm giá / Tin tức | Không áp dụng (dữ liệu tĩnh) | — |

## 5. Kiểm tra

1. `npm run build` (tsc + vite) và `npm run lint` phải qua
2. Chạy dev server và xem trong browser ở **desktop 1280** và **mobile 375**: từng khối, hover, hiệu ứng khi cuộn tới chỉ chạy 1 lần, đổi tab tag, các link danh mục / tầm giá / tag / blog mở đúng trang lọc
3. Giả lập `prefers-reduced-motion: reduce` và kiểm tra nội dung hiện ngay
4. Không thêm unit test vì project chưa có framework test và logic mới rất đơn giản (lọc cấp 1, lấy top 4 tag)
5. Backend phải đang chạy mới kiểm được dữ liệu thật. Nếu không, chỉ kiểm được skeleton và trạng thái lỗi

## 6. Ngoài phạm vi

- Khối countdown flash sale: backend chưa có dữ liệu khuyến mãi công khai
- Parallax theo cuộn và hiệu ứng lò xo: cân nhắc Framer Motion nếu sau này cần
- Đổi hover của `ProductCard` trên toàn site
- Header và Footer
