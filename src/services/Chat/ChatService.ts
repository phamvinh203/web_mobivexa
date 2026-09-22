/**
 * Chat API — map 1-1 với be_mobivexa/src/routes/chat.route.ts
 *
 *   createSession   POST /chat/sessions                201
 *   sendMessage     POST /chat/messages                200
 *   getMessages     GET  /chat/sessions/:id/messages   200
 *
 * Không endpoint nào bắt đăng nhập (optionalAuthenticate). axiosInstance vẫn tự
 * đính access token khi có, và đó chính là thứ khiến BE gắn phiên vào tài khoản.
 *
 * Hai mã lỗi phải chờ đợi ở luồng bình thường, không phải sự cố:
 *   429 chatLimiter  — nhắn quá 15 lượt/phút
 *   503 AppError     — Gemini timeout / hết quota ("Trợ lý đang bận...")
 * Cả hai đều kèm `message` tiếng Việt, cứ hiện thẳng bằng getApiErrorMessage.
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  ChatHistoryResponse,
  CreateSessionResponse,
  SendMessagePayload,
  SendMessageResponse,
} from './ChatTypes'

/**
 * Tạo phiên rỗng. FE KHÔNG gọi hàm này ở luồng chat: sendMessage thiếu
 * sessionId đã tự tạo phiên và trả id về, gọi thêm ở đây là tốn một request
 * cùng một suất trong hạn mức 15 lượt/phút. Giữ lại để map đủ router.
 */
export async function createSession(): Promise<CreateSessionResponse> {
  const { data } = await axiosInstance.post<CreateSessionResponse>('/chat/sessions')
  return data
}

export async function sendMessage(payload: SendMessagePayload): Promise<SendMessageResponse> {
  const { data } = await axiosInstance.post<SendMessageResponse>('/chat/messages', payload)
  return data
}

/**
 * Lịch sử của một phiên, sắp tăng dần theo thời gian.
 *
 * 404 có HAI nghĩa gộp làm một (BE cố ý, để endpoint không thành máy dò phiên):
 * phiên không tồn tại, HOẶC phiên thuộc tài khoản khác. Phía gọi xử lý cả hai
 * giống nhau — quên id đang lưu và mở phiên mới.
 */
export async function getMessages(sessionId: string): Promise<ChatHistoryResponse> {
  const { data } = await axiosInstance.get<ChatHistoryResponse>(`/chat/sessions/${sessionId}/messages`)
  return data
}
