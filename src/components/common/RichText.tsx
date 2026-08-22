import { useMemo } from 'react'
import Box from '@mui/material/Box'
import DOMPurify from 'dompurify'
import { BRAND } from '../../config/brand'

/**
 * Thẻ cho phép giữ lại — đúng những gì trình soạn thảo bên admin sinh ra, cộng
 * vài thẻ họ hàng. KHÔNG có script/iframe/style/form: nội dung này do admin
 * nhập nhưng vẫn phải coi là dữ liệu, không phải mã.
 */
const ALLOWED_TAGS = [
  'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'small', 'sup', 'sub',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'span', 'div',
]

const ALLOWED_ATTR = ['href', 'title', 'alt', 'src', 'width', 'height', 'colspan', 'rowspan', 'target', 'rel']

/**
 * Link RA NGOÀI thì mở tab mới và cắt window.opener. Chỉ http(s) — neo trong
 * trang (#thong-so) hay đường dẫn nội bộ (/san-pham/...) mà gắn target="_blank"
 * là bấm vào mở tab trắng của chính trang đó, hoặc nạp lại cả bundle thay vì
 * điều hướng bằng router.
 *
 * Hook nằm ở tầng module nên áp cho MỌI lời gọi DOMPurify.sanitize() trong app
 * — hiện chỉ có component này gọi; ai thêm chỗ gọi thứ hai phải biết điều đó.
 */
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  const href = node.tagName === 'A' ? node.getAttribute('href') : null
  if (href && /^https?:\/\//i.test(href)) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer nofollow')
  }
})

interface RichTextProps {
  html: string
}

/**
 * Hiển thị nội dung HTML do admin soạn (mô tả sản phẩm, bài viết).
 *
 * Trước đây chỗ gọi in thẳng chuỗi này ra như văn bản thuần nên người dùng đọc
 * được cả thẻ `<h2><strong>...`. Đổ vào DOM thì phải lọc trước: kho dữ liệu
 * không kiểm tra HTML, mà một thẻ script lọt vào đây là chạy trên mọi phiên
 * khách hàng.
 */
export default function RichText({ html }: RichTextProps) {
  const clean = useMemo(
    () => DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR, FORBID_ATTR: ['style'] }),
    [html],
  )

  return (
    <Box
      dangerouslySetInnerHTML={{ __html: clean }}
      sx={{
        color: 'text.secondary',
        lineHeight: 1.8,
        // Trình soạn thảo bên admin không kèm CSS, nên định kiểu ở đây — không
        // thì h2/blockquote/ul rơi về mặc định của trình duyệt, lạc hẳn với trang.
        '& > *:first-of-type': { mt: 0 },
        '& > *:last-child': { mb: 0 },
        '& h1, & h2, & h3, & h4': { color: 'text.primary', fontWeight: 800, mt: 3, mb: 1.5, lineHeight: 1.3 },
        '& h1': { fontSize: 26 },
        '& h2': { fontSize: 22 },
        '& h3': { fontSize: 18 },
        '& h4': { fontSize: 16 },
        '& p': { my: 1.5 },
        '& strong, & b': { color: 'text.primary', fontWeight: 700 },
        '& ul, & ol': { pl: 3, my: 1.5 },
        '& li': { my: 0.5 },
        '& li > p': { my: 0.25 },
        '& blockquote': {
          m: 0,
          my: 2,
          px: 2.5,
          py: 0.5,
          borderLeft: '3px solid',
          borderColor: BRAND.teal,
          bgcolor: BRAND.paper,
          borderRadius: '0 12px 12px 0',
        },
        '& a': { color: 'primary.dark', fontWeight: 600, textDecoration: 'underline' },
        // Ảnh trong mô tả là ảnh gốc admin tải lên, không chặn thì tràn cột
        '& img': { maxWidth: '100%', height: 'auto', display: 'block', borderRadius: 3, my: 2 },
        '& table': { width: '100%', borderCollapse: 'collapse', my: 2, display: 'block', overflowX: 'auto' },
        '& th, & td': { border: '1px solid', borderColor: 'divider', p: 1, textAlign: 'left' },
        '& code': { bgcolor: BRAND.paper, px: 0.75, py: 0.25, borderRadius: 1, fontSize: 14 },
        '& pre': { bgcolor: BRAND.paper, p: 2, borderRadius: 2, overflowX: 'auto' },
      }}
    />
  )
}
