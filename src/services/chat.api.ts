/**
 * Chat API — POST /api/chat theo hợp đồng SSE (ghim cứng với be_mobivexa).
 *
 * CỐ TÌNH dùng fetch thay vì axiosInstance: axios đến 1.x vẫn không expose
 * ReadableStream của response một cách tiện dụng để đọc từng chunk, mà chat cần
 * render chữ DẦN theo từng delta. Nên luồng này tự lo ba việc mà interceptor của
 * axiosInstance vốn làm:
 *   1. base URL      — cùng biến VITE_API_URL, không hardcode nơi khác.
 *   2. Authorization — getAccessToken() có thì gắn Bearer (optional auth ở BE:
 *                      guest vẫn chat được, có token thì phiên gắn về tài khoản).
 *   3. lỗi HTTP      — ném ChatStreamError kèm status để useChat phân 400/429/503.
 *
 * Định dạng event (mỗi khối cách nhau "\n\n", mỗi dòng "field: giá trị"):
 *   event: session  → data: {"sessionId":"..."}
 *   event: delta    → data: {"text":"..."}
 *   event: products → data: {"items":[{id,slug,name,brand,salePrice,originalPrice,imageUrl}]}
 *   event: done     → data: {"messageId":"...","sessionId":"..."}
 *   event: error    → data: {"code":"...","message":"..."}
 */
import { getAccessToken } from '../utils/auth'

/** Giống cách axiosInstance suy ra baseURL — đổi env chỉ phải sửa một quy ước. */
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/** Sản phẩm rút gọn trong event `products`. Giá nhận cả number lẫn string (Decimal của Prisma). */
export interface ChatStreamProduct {
  id: string
  slug: string
  name: string
  /** BE ghim là string; render defensively ở ProductCardMini để không vỡ nếu BE trả object brand. */
  brand: string
  salePrice: number | string
  originalPrice: number | string
  imageUrl: string | null
}

export type ChatStreamEvent =
  | { type: 'session'; sessionId: string }
  | { type: 'delta'; text: string }
  | { type: 'products'; items: ChatStreamProduct[] }
  | { type: 'done'; messageId: string; sessionId: string }
  | { type: 'error'; code: string; message: string }

export type ChatStreamEventType = ChatStreamEvent['type']

/** Lỗi HTTP trước khi stream kịp chạy (400/429/503...), hoặc JSON `data` sai kiểu. */
export class ChatStreamError extends Error {
  /** undefined khi lỗi ở tầng mạng/fetch — khác với 4xx/5xx có body. */
  status?: number
  code?: string

  constructor(message: string, status?: number, code?: string) {
    super(message)
    this.name = 'ChatStreamError'
    this.status = status
    this.code = code
  }
}

export interface SendMessageStreamArgs {
  /** undefined ở lượt đầu — BE tự tạo phiên và trả về qua event `session`. */
  sessionId?: string
  message: string
  signal?: AbortSignal
  onEvent: (event: ChatStreamEvent) => void
}

interface ParsedSseBlock {
  event: string
  data: string
}

/** Tách một khối SSE ("\n\n") thành {event, data}; khối không có event thì bỏ qua. */
function parseSseBlock(block: string): ParsedSseBlock | null {
  let event = ''
  const dataLines: string[] = []

  for (const line of block.split('\n')) {
    // Dòng bắt đầu bằng ":" là comment/heartbeat của server — bỏ.
    if (line.startsWith(':') || line.trim() === '') continue

    const colonAt = line.indexOf(':')
    if (colonAt === -1) continue

    const field = line.slice(0, colonAt)
    // Spec SSE: sau dấu ":" có MỘT dấu cách thì bỏ; data nhiều dòng nối bằng "\n".
    const value = line.slice(colonAt + 1).replace(/^ /, '')

    if (field === 'event') event = value
    else if (field === 'data') dataLines.push(value)
  }

  if (!event || dataLines.length === 0) return null
  return { event, data: dataLines.join('\n') }
}

/** Ép data JSON 1 dòng về ChatStreamEvent; sai shape thì bỏ event đó (forward-compatible). */
function toStreamEvent(type: string, raw: string): ChatStreamEvent | null {
  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return null
  }

  switch (type) {
    case 'session':
      return typeof payload.sessionId === 'string' && payload.sessionId !== ''
        ? { type: 'session', sessionId: payload.sessionId }
        : null
    case 'delta':
      return typeof payload.text === 'string' ? { type: 'delta', text: payload.text } : null
    case 'products':
      return Array.isArray(payload.items) ? { type: 'products', items: payload.items as ChatStreamProduct[] } : null
    case 'done':
      return typeof payload.sessionId === 'string'
        ? { type: 'done', messageId: String(payload.messageId ?? ''), sessionId: payload.sessionId }
        : null
    case 'error':
      return {
        type: 'error',
        code: String(payload.code ?? 'UNKNOWN'),
        message: String(payload.message ?? 'Đã có lỗi xảy ra. Bạn thử lại giúp mình nhé.'),
      }
    default:
      return null // event lạ từ tương lai — bỏ qua, không làm vỡ luồng hiện tại
  }
}

/**
 * Gửi một lượt chat và đẩy từng event về callback. Resolve khi stream kết thúc
 * (server ngắt hoặc `done`), reject với ChatStreamError khi lỗi HTTP/mạng.
 */
export async function sendMessageStream({ sessionId, message, signal, onEvent }: SendMessageStreamArgs): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  }

  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({ sessionId, message }),
    })
  } catch (err) {
    // Abort do người dùng (bắt đầu chat mới) không phải lỗi — ném lại để caller nhận biết.
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ChatStreamError('Không kết nối được trợ lý. Bạn kiểm tra mạng rồi thử lại nhé.')
  }

  if (!response.ok) {
    // BE trả JSON { message } cho 400/429/503 — dùng thẳng để hiện cho khách.
    let serverMessage = ''
    try {
      const body = (await response.json()) as { message?: unknown }
      if (typeof body.message === 'string') serverMessage = body.message
    } catch {
      // body không phải JSON — dùng message mặc định bên dưới.
    }
    throw new ChatStreamError(serverMessage || 'Trợ lý đang gặp sự cố. Bạn thử lại sau nhé.', response.status)
  }

  if (!response.body) {
    throw new ChatStreamError('Trình duyệt không hỗ trợ đọc phản hồi dạng stream.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const flushBlock = (block: string) => {
    const parsed = parseSseBlock(block)
    if (!parsed) return
    const event = toStreamEvent(parsed.event, parsed.data)
    if (event) onEvent(event)
  }

  try {
    // Chunk có thể cắt GIỮA một khối SSE, nên luôn dồn buffer và chỉ xử lý khi
    // thấy đủ cặp "\n\n" — phần đuôi chưa kết thúc thì chờ chunk kế tiếp.
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      let separatorAt: number
      while ((separatorAt = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, separatorAt)
        buffer = buffer.slice(separatorAt + 2)
        flushBlock(block)
      }
    }

    // Server ngắt mà không gửi "\n\n" cuối — nốt đuôi còn lại vẫn phải xử lý.
    if (buffer.trim() !== '') flushBlock(buffer)
  } finally {
    reader.releaseLock()
  }
}
