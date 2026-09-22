/**
 * Ghi nhớ phiên chat đang mở giữa các lần tải trang.
 *
 * Chỉ lưu ĐÚNG sessionId, không lưu nội dung: toàn bộ tin nhắn đã nằm ở BE và
 * lấy lại được bằng GET /chat/sessions/:id/messages. Chép thêm một bản vào
 * localStorage là tự tạo ra bản thứ hai để lệch nhau.
 */

const STORAGE_KEY = 'mobivexa_chat_session'

interface StoredSession {
  sessionId: string
  /** id tài khoản lúc chat, null nếu khi đó là khách vãng lai. */
  ownerId: string | null
}

function parse(raw: string): StoredSession | null {
  try {
    const parsed: unknown = JSON.parse(raw) as StoredSession
    if (typeof parsed !== 'object' || parsed === null) return null

    const { sessionId, ownerId } = parsed as Partial<StoredSession>
    if (typeof sessionId !== 'string' || sessionId === '') return null
    if (ownerId !== null && typeof ownerId !== 'string') return null

    return { sessionId, ownerId }
  } catch {
    return null
  }
}

/**
 * Phiên dùng được cho người đang đăng nhập, null nếu không có hoặc không phải
 * của họ.
 *
 * Phiên của KHÁCH (ownerId null) thì ai cũng nhận được — đúng với BE:
 * resolveSession chỉ chặn khi session.userId đã có giá trị và khác người gọi.
 * Nhờ vậy khách chat dở rồi đăng nhập vẫn đọc tiếp được mạch cũ, và BE sẽ gắn
 * phiên đó về tài khoản ở lượt gửi kế tiếp.
 *
 * Ngược lại, phiên của tài khoản A không bao giờ hiện trên màn hình của B hay
 * của khách: đó là lịch sử mua sắm của người khác.
 */
export function readChatSession(currentUserId: string | null): string | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  const stored = parse(raw)
  if (!stored) {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }

  if (stored.ownerId !== null && stored.ownerId !== currentUserId) {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }

  return stored.sessionId
}

export function writeChatSession(sessionId: string, ownerId: string | null): void {
  const value: StoredSession = { sessionId, ownerId }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

export function clearChatSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}
