/**
 * Markdown CƠ BẢN cho bubble bot → HTML đã khử trùng.
 *
 * Bot trả lời dạng text thường kèm **bold**, gạch đầu dòng và thỉnh thoảng link.
 * Chỉ hiện thực đúng bộ đó — không phải một parser markdown đầy đủ: bot được
 * BE giữ trong phạm vi tư vấn nên cú pháp phức tạp (bảng, code block) gần như
 * không xảy ra, còn parser lớn thì tạo bề mặt lỗi nhiều hơn lợi ích.
 *
 * An toàn (gián tiếp): bot là model sinh văn bản tự do nên phải coi như dữ liệu.
 *   - Bước 1: escape toàn bộ HTML trong chuỗi gốc → thẻ do model bịa thành chữ.
 *   - Bước 2: chỉ tự sinh đúng vài thẻ trắng danh sách bên dưới.
 *   - Bước 3: DOMPurify dọn lần cuối theo allowlist (lớn dự phòng).
 * Link chỉ giữ khi trỏ về chính trang shop (đường dẫn nội bộ hoặc cùng hostname)
 * — link ngoài/javascript: bị triệt tiêu, chỉ còn lại chữ của nó.
 */

import DOMPurify from 'dompurify'

const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'a', 'code']
const ALLOWED_ATTR = ['href', 'title', 'target', 'rel']

/** Escape trước, chuyển markdown sau — nếu làm ngược lại thì `<script>` do model sinh sẽ sống sót. */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Link được phép: đường dẫn nội bộ ("/san-pham/...", "/tin-tuc/...") hoặc tuyệt
 * đối http(s) cùng hostname với trang đang chạy. Domain shop thay đổi theo môi
 * trường (localhost, staging, production) nên lấy từ window lúc render thay vì
 * hardcode.
 */
function isAllowedHref(href: string): boolean {
  if (/^\/(?!\/)/.test(href)) return true // "/..." nội bộ, loại trừ "//" (protocol-relative đi ra ngoài)

  try {
    const url = new URL(href)
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname === window.location.hostname
  } catch {
    return false
  }
}

/** [chữ](link) → thẻ a nếu link an toàn, không thì chỉ còn chữ (bot không tạo được link đáng ngờ). */
function renderLink(_match: string, label: string, href: string): string {
  if (!isAllowedHref(href)) return label
  const external = /^https?:\/\//i.test(href)
  const attrs = external ? ' target="_blank" rel="noopener noreferrer nofollow"' : ''
  return `<a href="${escapeHtml(href)}"${attrs}>${label}</a>`
}

function renderInline(text: string): string {
  let out = text
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  // *(chưa bold)* in nghiêng — đặt sau bold để "**a**" không bị ăn thành "*<strong>a</strong>*".
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, renderLink)
  return out
}

/** Chuyển văn bản markdown thô (đã escape) thành HTML theo dòng: bullet, đánh số, xuống dòng. */
function markdownToHtml(raw: string): string {
  const escaped = escapeHtml(raw)
  const lines = escaped.split('\n')
  const html: string[] = []
  let listType: 'ul' | 'ol' | null = null

  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`)
      listType = null
    }
  }

  for (const line of lines) {
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/)
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/)

    if (bullet || ordered) {
      const wanted = bullet ? 'ul' : 'ol'
      if (listType !== wanted) {
        closeList()
        html.push(`<${wanted}>`)
        listType = wanted
      }
      html.push(`<li>${renderInline((bullet ?? ordered)![1])}</li>`)
      continue
    }

    closeList()
    if (line.trim() === '') continue
    html.push(`<p>${renderInline(line)}</p>`)
  }
  closeList()

  return html.join('')
}

/**
 * API của module: văn bản bot (thô, có thể đang dở stream) → HTML an toàn để
 * đổ vào dangerouslySetInnerHTML.
 */
export function renderChatMarkdown(text: string): string {
  if (text.trim() === '') return ''
  return DOMPurify.sanitize(markdownToHtml(text), {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // FORBID_CONTENTS: nội dung bên trong thẻ cấm (nếu lọt) bị xoá sổ thay vì
    // giữ lại trần trụi — chính sách "chỉ cho cái đã liệt kê" của bubble bot.
    FORBID_TAGS: ['img', 'iframe', 'script', 'style', 'svg', 'video', 'audio', 'form', 'input'],
    FORBID_ATTR: ['style', 'srcset', 'src', 'onerror', 'onload'],
  })
}
