/**
 * Ghi nhớ phiên chat + nội dung hội thoại giữa các lần tải trang (key ghim cứng
 * "mobivexa_chat_session").
 *
 * Khác bản cũ (chỉ lưu sessionId rồi GET lịch sử từ BE): hợp đồng SSE mới KHÔNG
 * có endpoint đọc lịch sử — POST /api/chat chỉ trả stream của lượt hiện tại. Nên
 * nội dung phải do FE tự lưu, và card sản phẩm cũng được giữ lại để render lại
 * đúng sau khi F5 thay vì mất hết.
 */

import type { ChatStreamProduct } from '../chat.api'

export const CHAT_STORAGE_KEY = 'mobivexa_chat_session'

/** Một bong bóng được lưu: chỉ user/bot HOÀN CHỈNH, không lưu bong bóng lỗi hay tin đang stream. */
export interface StoredChatMessage {
  role: 'USER' | 'MODEL'
  content: string
  products?: ChatStreamProduct[]
}

interface StoredChatState {
  sessionId: string | null
  /** id tài khoản lúc chat, null nếu khi đó là khách vãng lai. */
  ownerId: string | null
  messages: StoredChatMessage[]
}

/** Giới hạn phòng khi hội thoại chạy rất dài làm tràn quota localStorage. */
const MAX_STORED_MESSAGES = 100

function parse(raw: string): StoredChatState | null {
  try {
    const parsed: unknown = JSON.parse(raw) as StoredChatState
    if (typeof parsed !== 'object' || parsed === null) return null

    const { sessionId, ownerId, messages } = parsed as Partial<StoredChatState>
    if (sessionId !== null && typeof sessionId !== 'string') return null
    if (ownerId !== null && typeof ownerId !== 'string') return null
    if (!Array.isArray(messages)) return null

    // Mỗi phần tử phải đúng shape, sai thì bỏ từng cái thay vì vứt cả phiên.
    const valid = messages.filter(
      (message): message is StoredChatMessage =>
        typeof message === 'object' &&
        message !== null &&
        (message.role === 'USER' || message.role === 'MODEL') &&
        typeof message.content === 'string',
    )

    return { sessionId, ownerId, messages: valid }
  } catch {
    return null
  }
}

/**
 * Trả về hội thoại CỦA NGƯỜI ĐANG DÙNG. Phiên của tài khoản A không bao giờ
 * hiện trên màn hình của B — đó là lịch sử tư vấn mua sắm của người khác.
 * Phiên của KHÁCH (ownerId null) thì ai cũng nhận tiếp được: BE gắn phiên vào
 * tài khoản ở lượt gửi kế tiếp nên mạch hội thoại vẫn liền.
 */
export function readChatState(currentUserId: string | null): { sessionId: string | null; messages: StoredChatMessage[] } | null {
  let raw: string | null
  try {
    raw = localStorage.getItem(CHAT_STORAGE_KEY)
  } catch {
    return null // localStorage bị chặn (duyệt ẩn nghiêm ngặt) — chat vẫn chạy, chỉ là không nhớ
  }
  if (!raw) return null

  const stored = parse(raw)
  if (!stored) {
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY)
    } catch {
      // bỏ qua — không xoá được cũng không chặn chat
    }
    return null
  }

  if (stored.ownerId !== null && stored.ownerId !== currentUserId) {
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY)
    } catch {
      // bỏ qua
    }
    return null
  }

  return { sessionId: stored.sessionId, messages: stored.messages }
}

/**
 * Ghi đè toàn bộ trạng thái. Gọi ở thời điểm hội thoại ỔN ĐỊNH (sau done, sau
 * xoá bong bóng lỗi) — không gọi trong lúc stream để tránh viết localStorage
 * hàng chục lần mỗi giây.
 */
export function writeChatState(state: { sessionId: string | null; messages: StoredChatMessage[] }, ownerId: string | null): void {
  const value: StoredChatState = {
    sessionId: state.sessionId,
    ownerId,
    messages: state.messages.slice(-MAX_STORED_MESSAGES),
  }
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Quota đầy hoặc storage bị chặn — chat trong phiên vẫn chạy bình thường.
  }
}

export function clearChatState(): void {
  try {
    localStorage.removeItem(CHAT_STORAGE_KEY)
  } catch {
    // bỏ qua
  }
}
