/**
 * Types cho phần CÔNG KHAI của be_mobivexa/src/routes/blog.route.ts (`/api/blog/*`).
 * Bám sát docs/blog/architecture/api-contract.md Mục 1–2 — không tự đổi tên field.
 *
 * Nhánh `/api/admin/blog/*` (AdminPostListItem/AdminPostDetail...) cố tình không
 * khai — app này là storefront, không có màn quản trị blog.
 */

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

/**
 * 14 giá trị cố định (DEC-blog-01, NFR-blog-010). Chỉ dùng cho type-safety khi
 * đọc field `contentType` — client hiện chưa hiển thị nhãn Content Type ở đâu
 * nên KHÔNG khai thêm bảng nhãn (tránh dữ liệu tĩnh trùng lặp không ai đọc).
 */
export type BlogContentType =
  | 'NEWS'
  | 'SMARTPHONE_NEWS'
  | 'REVIEW'
  | 'COMPARISON'
  | 'GUIDE'
  | 'TIP_ANDROID'
  | 'TIP_IPHONE'
  | 'BUYING_ADVICE'
  | 'TOP_LIST'
  | 'PROMOTION'
  | 'BRAND_NEWS'
  | 'ACCESSORY'
  | 'KNOWLEDGE'
  | 'FAQ'

/** Dạng rút gọn dùng ở `PostCard.category`, breadcrumb, chip. */
export interface BlogCategoryRef {
  id: string
  name: string
  slug: string
  isActive: boolean
}

/** `PostPublicDetail.category` — thêm `parent` cho breadcrumb (FR-blog-035). */
export interface BlogCategoryWithParent extends BlogCategoryRef {
  parent: BlogCategoryRef | null
}

export interface BlogTag {
  id: string
  name: string
  slug: string
}

export interface PostFaq {
  id: string
  question: string
  answer: string
}

/** `answer` là text thuần — FE tự xuống dòng, KHÔNG render như HTML (api-contract.md 1.2). */
export interface RelatedProduct {
  id: string
  name: string
  slug: string
  imageUrl: string | null
  /** Prisma Decimal → chuỗi. `null` khi sản phẩm không còn biến thể đang bán. */
  salePrice: string | null
  originalPrice: string | null
}

export interface PostSeo {
  title: string
  description: string
  keywords: string | null
  canonicalUrl: string | null
  ogImage: string | null
}

// ─── GET /blog/posts, /blog/search, trang chủ (limit=3) → PostCard[] ──────────

/**
 * `excerpt`/`coverImageUrl`/`contentType`/`category` có thể `null` — chỉ xảy
 * ra ở bản preview (api-contract.md Mục 2.5, RVW-025 #3); danh sách công khai
 * thường thì luôn đủ vì BR-blog-007 bắt buộc đủ trường trước khi publish.
 */
export interface PostCard {
  id: string
  title: string
  slug: string
  excerpt: string | null
  coverImageUrl: string | null
  contentType: BlogContentType | null
  category: BlogCategoryRef | null
  authorName: string
  publishedAt: string | null
  readingTimeMinutes: number
  viewCount: number
}

// ─── GET /blog/posts/:slug, /blog/preview/:token → PostPublicDetail ───────────

export interface PostPublicDetail extends Omit<PostCard, 'category'> {
  category: BlogCategoryWithParent | null
  contentHtml: string
  updatedAt: string
  tags: BlogTag[]
  faqs: PostFaq[]
  /** Tối đa 6, đã lọc chỉ bài công khai (BR-blog-019). Rỗng → FE ẩn khối. */
  relatedPosts: PostCard[]
  /** Chỉ sản phẩm `isActive=true` (BR-blog-021). Rỗng → FE ẩn khối. */
  relatedProducts: RelatedProduct[]
  seo: PostSeo
}

// ─── GET /blog/posts (list/category/tag/trang chủ) ────────────────────────────

export interface BlogPostListQuery {
  page?: number
  limit?: number
  category?: string
  tag?: string
}

/** Chỉ có khi lọc theo category — `children` chỉ gồm con đang `isActive=true`. */
export interface BlogPostListCategory {
  id: string
  name: string
  slug: string
  description: string | null
  parent: BlogCategoryRef | null
  children: { name: string; slug: string }[]
}

export interface BlogPostListTag {
  id: string
  name: string
  slug: string
}

export interface BlogPostListResponse {
  posts: PostCard[]
  pagination: Pagination
  category?: BlogPostListCategory
  tag?: BlogPostListTag
}

// ─── GET /blog/search ──────────────────────────────────────────────────────────

export interface BlogSearchQuery {
  q: string
  page?: number
  limit?: number
}

export interface BlogSearchResponse {
  posts: PostCard[]
  pagination: Pagination
  q: string
}

// ─── GET /blog/posts/:slug ──────────────────────────────────────────────────────

export interface BlogPostDetailResponse {
  post: PostPublicDetail
}

// ─── GET /blog/preview/:token (ADR-blog-006) ───────────────────────────────────

export interface BlogPreviewResponse {
  post: PostPublicDetail
  preview: {
    status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED'
    scheduledAt: string | null
    expiresAt: string
  }
}

// ─── GET /blog/categories (BR-blog-030) ────────────────────────────────────────

/** Phẳng, chỉ `isActive=true` — FE tự dựng cây (DEC-blog-29, xem `blogHelpers.ts`). */
export interface BlogCategory {
  id: string
  name: string
  slug: string
  description: string | null
  parentId: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface BlogCategoriesResponse {
  categories: BlogCategory[]
}
