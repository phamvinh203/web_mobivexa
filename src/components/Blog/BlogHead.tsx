interface BlogHeadProps {
  title: string
  description?: string
  keywords?: string | null
  /**
   * `undefined` → tự tính `origin + pathname` (KHÔNG kèm query/hash — RVW-021:
   * `location.href` từng kéo theo `?utm_…`/`#toc-heading-N`/token preview vào
   * canonical). Truyền string → dùng nguyên giá trị đó (vd `post.seo.canonicalUrl`
   * đã fallback sẵn, hoặc URL kèm `?page=N` tự tính ở trang danh mục/tag).
   * Truyền `null` → TẮT HẲN canonical/`og:url` (trang preview có token nằm
   * ngay trong PATH nên không có "bản sạch" nào để fallback; trang lỗi/404).
   */
  canonical?: string | null
  ogImage?: string | null
  ogType?: 'website' | 'article'
  /** Nội dung thô của `<meta name="robots">` — bỏ trống = trang được index bình thường. */
  robots?: string
  publishedTime?: string | null
  /** Chỉ trang `/tin-tuc` gắn `<link rel=alternate>` trỏ RSS feed. */
  rssHref?: string
}

/**
 * SEO head bằng thẻ React 19 native — KHÔNG dùng react-helmet (ADR-blog-003).
 * React 19 tự hoist `<title>`/`<meta>`/`<link>` lên `<head>` dù render ở đâu
 * trong cây, và tự gỡ khi component unmount (đổi trang) — không cần cleanup
 * tay. Mỗi trang blog chỉ render ĐÚNG 1 `<BlogHead>`.
 */
export default function BlogHead({
  title,
  description,
  keywords,
  canonical,
  ogImage,
  ogType = 'website',
  robots,
  publishedTime,
  rssHref,
}: BlogHeadProps) {
  const resolvedCanonical =
    canonical === null
      ? undefined
      : (canonical ?? (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined))

  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      {robots && <meta name="robots" content={robots} />}
      {resolvedCanonical && <link rel="canonical" href={resolvedCanonical} />}
      {rssHref && <link rel="alternate" type="application/rss+xml" title="Tin tức Mobivexa" href={rssHref} />}

      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={ogType} />
      {resolvedCanonical && <meta property="og:url" content={resolvedCanonical} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
    </>
  )
}
