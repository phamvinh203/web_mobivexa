/**
 * Giới hạn chatbot — mirror be_mobivexa/src/validators/chat.validator.ts.
 *
 * Cùng lý do với reviewLimits.ts: BE nới giới hạn thì chỉ phải sửa một chỗ ở FE.
 */

/** validateSendMessage: message.length > 2000 -> 400. Đếm TRƯỚC khi trim. */
export const MAX_CHAT_MESSAGE = 2000

/**
 * CỐ TÌNH không mirror chatLimiter (15 lượt/phút): bộ đếm nằm ở BE và tính theo
 * IP, FE đếm lại chỉ ra một con số thứ hai chắc chắn lệch. Cứ để BE trả 429 rồi
 * hiện đúng message của nó ("Bạn nhắn quá nhanh, vui lòng chờ một lát").
 */
