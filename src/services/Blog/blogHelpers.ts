/**
 * Helper thuần cho blog (không gọi API, không JSX):
 *   - buildBlogCategoryMenu: cây danh mục cho menu điều hướng (BR-blog-030)
 *   - buildTableOfContents: mục lục tự sinh từ H2/H3 (FR-blog-031)
 *   - getCategoryBreadcrumbChain: chuỗi [cha?, danh mục] cho breadcrumb (FR-blog-035)
 *   - buildBlogJsonLd: JSON-LD Article+BreadcrumbList+FAQPage (FR-blog-043/DEC-blog-28)
 */
import type { BlogCategoryRef, BlogCategoryWithParent, BlogCategory, PostFaq, PostPublicDetail } from './BlogTypes'

// ── Cây danh mục cho menu điều hướng (BR-blog-030 / DEC-blog-29) ───────────────

export interface BlogCategoryTreeNode extends BlogCategory {
  children: BlogCategoryTreeNode[]
}

/**
 * `GET /blog/categories` chỉ trả category `isActive=true` (phẳng, api-contract.md
 * Mục 2.6). Một category con có thể có `parentId` trỏ tới category KHÔNG có mặt
 * trong mảng này (cha đó `isActive=false`, đã bị BE lọc bỏ) — theo BR-blog-030/
 * DEC-blog-29 nhánh đó phải ẩn HOÀN TOÀN khỏi menu, KHÔNG được nổi lên thành root
 * "mồ côi". Quy tắc này CHỈ ảnh hưởng menu — trang danh mục con vẫn mở được bình
 * thường qua URL trực tiếp (EC-blog-023), route đó không dùng hàm này.
 */
export function buildBlogCategoryMenu(categories: BlogCategory[]): BlogCategoryTreeNode[] {
  const byId = new Map<string, BlogCategoryTreeNode>(
    categories.map((category) => [category.id, { ...category, children: [] }]),
  )
  const roots: BlogCategoryTreeNode[] = []

  byId.forEach((node) => {
    if (node.parentId === null) {
      roots.push(node)
      return
    }
    const parent = byId.get(node.parentId)
    if (parent) parent.children.push(node) // cha vắng mặt (inactive) → bỏ hẳn node, không đẩy lên root
  })

  const sortRecursive = (list: BlogCategoryTreeNode[]) => {
    list.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'vi'))
    list.forEach((node) => sortRecursive(node.children))
  }
  sortRecursive(roots)

  return roots
}

// ── Mục lục tự sinh từ H2/H3 (FR-blog-031) ──────────────────────────────────────

export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

/**
 * Gán id tuần tự cho mọi H2/H3 trong `contentHtml`, trả lại HTML đã gán id +
 * danh sách mục lục để render `<a href="#id">` (BE không lưu id — api-contract.md
 * Mục 9). `DOMParser` chỉ PARSE, không thực thi gì nên an toàn dùng trực tiếp
 * trên HTML thô từ API; nơi RENDER thật (`RichText`) vẫn tự sanitize lại bằng
 * DOMPurify trước khi đưa vào DOM — đây là lớp phòng thủ kép theo BR-blog-023.
 */
export function buildTableOfContents(html: string): { toc: TocItem[]; html: string } {
  if (!html || typeof DOMParser === 'undefined') return { toc: [], html }

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const headings = Array.from(doc.querySelectorAll('h2, h3'))

  const toc = headings.map((el, index) => {
    const id = `toc-heading-${index}`
    el.id = id
    return { id, text: el.textContent?.trim() ?? '', level: (el.tagName === 'H2' ? 2 : 3) as 2 | 3 }
  })

  return { toc, html: doc.body.innerHTML }
}

// ── Chuỗi breadcrumb danh mục (FR-blog-035) ─────────────────────────────────────

/**
 * `[cha, danh mục]` (bỏ phần tử `null`) — nguồn DUY NHẤT cho cả breadcrumb UI
 * (`BlogArticle`/`PageBreadcrumb`, dùng `slug`+`isActive` để quyết link/text
 * theo QA-A-004) lẫn breadcrumb JSON-LD (`BlogDetailPage`, dùng `name`+`slug`
 * để build URL tuyệt đối) — tránh 2 nơi tự lặp lại logic "có category.parent
 * thì thêm trước" rồi lệch nhau dần.
 */
export function getCategoryBreadcrumbChain(category: BlogCategoryWithParent | null): BlogCategoryRef[] {
  if (!category) return []
  return category.parent ? [category.parent, category] : [category]
}

// ── Canonical cho trang danh sách có phân trang ─────────────────────────────────

/**
 * `origin + pathname` (ổn định theo route) + `?page=N` khi N > 1 — KHÔNG dùng
 * `window.location.href` vì nó kéo theo `?utm_…`/`#hash` vào canonical (RVW-021).
 */
export function getPagedCanonical(page: number): string {
  const { origin, pathname } = window.location
  return `${origin}${pathname}${page > 1 ? `?page=${page}` : ''}`
}

// ── JSON-LD (FR-blog-043 / DEC-blog-28) ─────────────────────────────────────────

export interface BreadcrumbEntry {
  name: string
  /** Bỏ trống cho node KHÔNG phải liên kết (trang hiện tại, category isActive=false). */
  url?: string
}

/**
 * Gộp `BlogPosting` + `BreadcrumbList` + (`FAQPage` nếu có FAQ) vào một khối
 * `@graph` duy nhất — 1 thẻ `<script type="application/ld+json">` (TC-blog-101).
 *
 * EC-blog-022: chuỗi `</script>` (vd trong FAQ answer admin gõ vào) không được
 * phép đóng thẻ `<script>` sớm — thay MỌI `<` bằng escape Unicode sau khi
 * `JSON.stringify`, đúng công thức trong api-contract.md/spec Mục 9.
 */
export function buildBlogJsonLd(post: PostPublicDetail, breadcrumb: BreadcrumbEntry[], pageUrl: string): string {
  const article = {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seo.description,
    ...(post.coverImageUrl && { image: [post.coverImageUrl] }),
    author: { '@type': 'Organization', name: post.authorName },
    ...(post.publishedAt && { datePublished: post.publishedAt }),
    dateModified: post.updatedAt,
    mainEntityOfPage: { '@type': 'WebPage', '@id': post.seo.canonicalUrl ?? pageUrl },
  }

  // RVW-025 #1: Google Rich Results báo lỗi "Missing field item" cho node
  // KHÔNG phải node cuối mà thiếu `item` — nên node giữa không có URL (category
  // đang tắt/không có cha) bị LOẠI HẲN khỏi JSON-LD (breadcrumb hiển thị trên
  // UI vẫn giữ dạng text bình thường, đây chỉ là dữ liệu structured data).
  // Node CUỐI (trang hiện tại) luôn giữ, kể cả không có URL — đúng chuẩn
  // BreadcrumbList (item cuối đại diện trang đang xem).
  const lastIndex = breadcrumb.length - 1
  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumb
      .filter((item, index) => item.url || index === lastIndex)
      .map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        ...(item.url && { item: item.url }),
      })),
  }

  const graph: unknown[] = [article, breadcrumbList]

  if (post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((faq: PostFaq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}
