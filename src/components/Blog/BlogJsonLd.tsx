import { buildBlogJsonLd, type BreadcrumbEntry } from '../../services/Blog/blogHelpers'
import type { PostPublicDetail } from '../../services/Blog/BlogTypes'

interface BlogJsonLdProps {
  post: PostPublicDetail
  breadcrumb: BreadcrumbEntry[]
  pageUrl: string
}

/**
 * FR-blog-043/DEC-blog-28: nhúng `<script type="application/ld+json">` gộp
 * `BlogPosting` + `BreadcrumbList` + `FAQPage` (nếu có) vào 1 khối `@graph`.
 * Chuỗi JSON đã qua `buildBlogJsonLd` (escape `<` → chống EC-blog-022) nên
 * `dangerouslySetInnerHTML` ở đây an toàn — đây là cách chuẩn để nhúng JSON-LD
 * trong React, không có API nào khác để đặt text thuần vào `<script>`.
 */
export default function BlogJsonLd({ post, breadcrumb, pageUrl }: BlogJsonLdProps) {
  const json = buildBlogJsonLd(post, breadcrumb, pageUrl)
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
