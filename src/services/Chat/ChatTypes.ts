/**
 * Types cho 3 endpoint trong be_mobivexa/src/routes/chat.route.ts.
 *
 * Router dùng `optionalAuthenticate` chứ không phải `authenticate`: khách vãng
 * lai chat được, còn khi có token thì phiên tự gắn về tài khoản. Nên KHÔNG có
 * type nào ở đây giả định là đã đăng nhập.
 */

/** Prisma enum ChatRole. 'MODEL' là bot, không phải 'ASSISTANT' hay 'BOT'. */
export type ChatRole = 'USER' | 'MODEL'

// ─── POST /chat/sessions → 201 ────────────────────────────────────────────────

export interface CreateSessionResponse {
  sessionId: string
}

// ─── POST /chat/messages → 200 ────────────────────────────────────────────────

export interface SendMessagePayload {
  /**
   * Bỏ trống ở lượt đầu: service bên BE tự tạo phiên rồi trả sessionId về, nhờ
   * vậy lượt chat đầu tiên chỉ tốn MỘT request thay vì hai.
   */
  sessionId?: string
  message: string
}

/**
 * Sản phẩm rút gọn cho card bấm được, gom từ các lần bot tra DB trong lượt đó
 * (tối đa 8, đã khử trùng theo id).
 *
 * Giá là CHUỖI vì Prisma trả Decimal — giống mọi giá khác trong app, cứ đưa
 * thẳng cho formatVND() vì hàm đó nhận `number | string`.
 */
export interface ChatProductCard {
  id: string
  name: string
  slug: string
  salePrice: string
  originalPrice: string
  imageUrl: string | null
}

export interface SendMessageResponse {
  /** Luôn có, kể cả lượt đầu không gửi sessionId — đây là lúc FE học được id. */
  sessionId: string
  reply: string
  /** Rỗng khi bot trả lời chay (chào hỏi, từ chối câu ngoài phạm vi). */
  products: ChatProductCard[]
}

// ─── GET /chat/sessions/:id/messages → 200 ────────────────────────────────────

export interface ChatHistoryMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: string
}

/**
 * Lịch sử chỉ có TEXT: BE lưu card sản phẩm dưới dạng vết tra cứu (toolCalls)
 * và không trả trường đó ra. Nên hội thoại khôi phục sau khi F5 sẽ mất phần
 * card — đổi lại không phải lưu ảnh chụp giá đã cũ. Card mới chỉ xuất hiện ở
 * các lượt chat tiếp theo.
 */
export interface ChatHistoryResponse {
  sessionId: string
  messages: ChatHistoryMessage[]
}
