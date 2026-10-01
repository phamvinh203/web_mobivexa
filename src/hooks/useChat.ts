import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChatStreamError,
  sendMessageStream,
  type ChatStreamProduct,
  type ChatStreamEvent,
} from '../services/chat.api'
import {
  clearChatState,
  readChatState,
  writeChatState,
  type StoredChatMessage,
} from '../services/Chat/chatStorage'
import { useAuth } from '../context/AuthContext'

/** Một bong bóng trong khung chat: tin user, tin bot (đang stream/hoàn chỉnh) và bong bóng lỗi. */
export interface ChatEntry {
  id: string
  role: 'USER' | 'MODEL'
  content: string
  /** Card sản phẩm bot trả kèm (event `products`). */
  products?: ChatStreamProduct[]
  /** Bot không trả lời được (429/503/mất mạng/event error). Hiện khác và có nút "Thử lại". */
  isError?: boolean
  /** Lượt này đang nhận delta — bubble hiện con trỏ nhấp nháy. */
  isStreaming?: boolean
}

/** id cục bộ cho bong bóng — tin lạc quan chưa có id nào từ BE mà React cần key ngay. */
let entryCounter = 0
function nextEntryId(): string {
  entryCounter += 1
  return `entry-${entryCounter}`
}

const NETWORK_ERROR =
  'Không gửi được tin nhắn. Bạn kiểm tra kết nối mạng rồi thử lại giúp mình nhé.'

/** BE ghim 429 = rate limit, FE đếm ngược 60s (hợp đồng, không đọc Retry-After). */
const RATE_LIMIT_SECONDS = 60

function toStoredMessages(entries: ChatEntry[]): StoredChatMessage[] {
  return entries
    .filter((entry) => !entry.isError && !entry.isStreaming)
    .map((entry) => ({
      role: entry.role,
      content: entry.content,
      ...(entry.products && entry.products.length > 0 ? { products: entry.products } : {}),
    }))
}

export interface UseChatResult {
  isOpen: boolean
  open: () => void
  close: () => void
  entries: ChatEntry[]
  isSending: boolean
  /** Số giây còn lại của hình phạt 429; 0 là chat bình thường. */
  rateLimitSeconds: number
  /** BE trả 503 (chatbot tắt) — widget tự ẩn, hết phiên trình duyệt mới thử lại. */
  isChatbotDisabled: boolean
  /** Lỗi phiên (session hết hạn/không tìm thấy) — hiện banner "Bắt đầu chat mới". */
  isSessionEnded: boolean
  /** Bot trả lời khi khung đang đóng — FAB hiện chấm chưa đọc tới khi mở ra. */
  hasUnread: boolean
  send: (message: string) => void
  /** Gửi lại đúng câu vừa hỏng, không bắt khách gõ lại. */
  retry: () => void
  startNewConversation: () => void
}

/**
 * Toàn bộ trạng thái của khung chat. Gọi ĐÚNG MỘT LẦN ở ChatWidget — widget
 * mount ở App nên nó sống xuyên mọi lần đổi trang, hội thoại không bị reset.
 *
 * Danh sách tin nhắn nằm ở useState (không phải cache TanStack): đây là dòng
 * chảy chỉ-thêm-vào của phiên đang mở, và mỗi delta là một lần đổi nội dung —
 * không tài nguyên nào để "refetch". Bền bỉ qua F5 bằng chatStorage (hợp đồng
 * SSE mới không có endpoint đọc lịch sử).
 */
export function useChat(): UseChatResult {
  const { user } = useAuth()
  const ownerId = user?.id ?? null

  const [isOpen, setIsOpen] = useState(false)
  const [isSending, setIsSending] = useState(false)
  // Đọc storage ĐÚNG MỘT LẦN lúc mount làm hạt giống cho cả entries lẫn sessionId.
  const [initialState] = useState(() => readChatState(ownerId))
  const [entries, setEntries] = useState<ChatEntry[]>(() =>
    (initialState?.messages ?? []).map((message) => ({
      id: nextEntryId(),
      role: message.role,
      content: message.content,
      ...(message.products ? { products: message.products } : {}),
    })),
  )
  const [sessionId, setSessionId] = useState<string | null>(initialState?.sessionId ?? null)
  /** Số giây còn lại của hình phạt 429; 0 = chat bình thường. */
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0)
  const [isChatbotDisabled, setIsChatbotDisabled] = useState(false)
  const [isSessionEnded, setIsSessionEnded] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)

  /** Bản sao của sessionId để callback stream không đóng băng giá trị cũ. */
  const sessionIdRef = useRef(sessionId)
  const isOpenRef = useRef(isOpen)
  const abortRef = useRef<AbortController | null>(null)
  /** Câu gần nhất đã gửi — nút "Thử lại" không bắt khách gõ lại. */
  const lastSentRef = useRef<string | null>(null)

  // Đồng bộ qua effect (không phải lúc render) — delta chỉ về sau khi render kịp commit nên không lệch.
  useEffect(() => {
    isOpenRef.current = isOpen
  }, [isOpen])

  const startNewConversation = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    clearChatState()
    sessionIdRef.current = null
    setSessionId(null)
    setEntries([])
    setIsSessionEnded(false)
    setIsSending(false)
    lastSentRef.current = null
  }, [])

  /**
   * Đăng xuất hoặc ĐỔI tài khoản thì xoá sạch khung chat: máy dùng chung mà vẫn
   * thấy hội thoại của người trước là rò rỉ lịch sử mua sắm. Khách đăng nhập
   * giữa chừng thì giữ nguyên — BE sẽ gắn phiên vào tài khoản ở lượt gửi kế tiếp.
   */
  const previousOwnerRef = useRef(ownerId)
  useEffect(() => {
    const previous = previousOwnerRef.current
    if (previous === ownerId) return

    previousOwnerRef.current = ownerId
    if (previous === null) return

    startNewConversation()
  }, [ownerId, startNewConversation])

  /**
   * Ghi storage ở thời điểm hội thoại ỔN ĐỊNH (không bubble lỗi, không đang
   * stream) — tránh viết localStorage hàng chục lần mỗi giây trong lúc delta
   * đổ về, và không lưu vĩnh viễn bong bóng lỗi tạm thời.
   */
  useEffect(() => {
    if (entries.length === 0) return
    if (isSessionEnded) return // phiên chết không được hồi sinh trong storage
    if (entries.some((entry) => entry.isStreaming || entry.isError)) return
    writeChatState({ sessionId: sessionIdRef.current, messages: toStoredMessages(entries) }, ownerId)
  }, [entries, isSessionEnded, ownerId])

  const isRateLimited = rateLimitSeconds > 0

  /**
   * Đếm ngược hình phạt 429. setInterval chạy trong effect (hệ thống ngoài), còn
   * giảm số giây là setState trong callback của interval — đúng luật hooks.
   */
  useEffect(() => {
    if (!isRateLimited) return

    const timer = window.setInterval(() => {
      setRateLimitSeconds((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isRateLimited])

  /**
   * Lỗi phiên: bot không thể tiếp tục với sessionId hiện tại. Xoá phiên (storage
   * lẫn ref) để lượt gửi SAU mở phiên mới; các lượt ĐANG có thì khoá input,
   * khách phải bấm "Bắt đầu chat mới" — không cho gửi vào phiên đã chết.
   *
   * Hợp đồng không ghim tên code, nên nhận diện theo họ "SESSION..." từ BE.
   */
  const handleSessionError = useCallback((botEntryId: string) => {
    abortRef.current = null
    sessionIdRef.current = null
    setSessionId(null)
    clearChatState()
    setIsSessionEnded(true)
    setIsSending(false)
    setEntries((current) => current.filter((entry) => entry.id !== botEntryId))
  }, [])

  /** Lỗi thường: giữ bubble lỗi đúng chỗ bot đang trả lời, kèm nút "Thử lại". */
  const handleStreamFailure = useCallback((botEntryId: string, message: string) => {
    abortRef.current = null
    setIsSending(false)
    setEntries((current) =>
      current.map((entry) =>
        entry.id === botEntryId ? { ...entry, isStreaming: false, isError: true, content: message } : entry,
      ),
    )
  }, [])

  const runStream = useCallback(
    (message: string, botEntryId: string) => {
      const controller = new AbortController()
      abortRef.current = controller

      const patchBot = (patch: (entry: ChatEntry) => ChatEntry) => {
        setEntries((current) => current.map((entry) => (entry.id === botEntryId ? patch(entry) : entry)))
      }

      const applyEvent = (event: ChatStreamEvent) => {
        switch (event.type) {
          case 'session':
            sessionIdRef.current = event.sessionId
            setSessionId(event.sessionId)
            break
          case 'delta':
            patchBot((entry) => ({ ...entry, content: entry.content + event.text }))
            // Khung đang đóng mà bot trả lời → chấm chưa đọc trên nút tròn.
            if (!isOpenRef.current) setHasUnread(true)
            break
          case 'products':
            patchBot((entry) => ({ ...entry, products: event.items }))
            if (!isOpenRef.current) setHasUnread(true)
            break
          case 'done':
            if (event.sessionId) {
              sessionIdRef.current = event.sessionId
              setSessionId(event.sessionId)
            }
            patchBot((entry) => ({ ...entry, isStreaming: false }))
            setIsSending(false)
            abortRef.current = null
            break
          case 'error':
            if (/SESSION/i.test(event.code)) {
              handleSessionError(botEntryId)
            } else {
              handleStreamFailure(botEntryId, event.message)
            }
            break
        }
      }

      void (async () => {
        setIsSending(true)
        try {
          await sendMessageStream({
            sessionId: sessionIdRef.current ?? undefined,
            message,
            signal: controller.signal,
            onEvent: applyEvent,
          })
        } catch (err) {
          // Khách bấm "Bắt đầu chat mới" giữa lúc stream — không phải lỗi hiển thị.
          if (err instanceof DOMException && err.name === 'AbortError') return

          if (err instanceof ChatStreamError) {
            if (err.status === 429) {
              setRateLimitSeconds(RATE_LIMIT_SECONDS)
              handleStreamFailure(botEntryId, err.message)
              return
            }
            if (err.status === 503) {
              // Chatbot tắt — ChatWidget tự ẩn. Không bubble lỗi vì cả widget đã biến mất.
              setIsChatbotDisabled(true)
              setIsSending(false)
              return
            }
            if (err.status === 404 || err.status === 410) {
              // Phiên đã bị xoá/hết hạn trước cả khi stream kịp chạy.
              handleSessionError(botEntryId)
              return
            }
            handleStreamFailure(botEntryId, err.message || NETWORK_ERROR)
            return
          }

          handleStreamFailure(botEntryId, NETWORK_ERROR)
        }
      })()
    },
    [handleSessionError, handleStreamFailure],
  )

  const send = useCallback(
    (raw: string) => {
      const message = raw.trim()
      // Chặn gửi khi đang chờ/trong hạn mức/bản lỗi phiên: lượt chồng lượt chỉ
      // tạo thêm bubble lỗi và mất thêm một suất rate limit.
      if (message === '' || isSending || rateLimitSeconds > 0 || isSessionEnded || isChatbotDisabled) return

      lastSentRef.current = message
      const botEntryId = nextEntryId()
      setEntries((current) => [
        // Dọn bong bóng lỗi cũ: khách hỏi tiếp thì lời than cũ không còn nghĩa.
        ...current.filter((entry) => !entry.isError),
        { id: nextEntryId(), role: 'USER', content: message },
        { id: botEntryId, role: 'MODEL', content: '', isStreaming: true },
      ])
      runStream(message, botEntryId)
    },
    [isSending, rateLimitSeconds, isSessionEnded, isChatbotDisabled, runStream],
  )

  const retry = useCallback(() => {
    const message = lastSentRef.current
    if (!message || isSending || rateLimitSeconds > 0 || isSessionEnded) return

    // Câu hỏi của khách vẫn còn, chỉ bỏ bubble lỗi rồi gửi lại — không thêm bản sao.
    const botEntryId = nextEntryId()
    setEntries((current) => [
      ...current.filter((entry) => !entry.isError),
      { id: botEntryId, role: 'MODEL', content: '', isStreaming: true },
    ])
    runStream(message, botEntryId)
  }, [isSending, rateLimitSeconds, isSessionEnded, runStream])

  const open = useCallback(() => {
    setIsOpen(true)
    setHasUnread(false)
  }, [])

  const close = useCallback(() => setIsOpen(false), [])

  return {
    isOpen,
    open,
    close,
    entries,
    isSending,
    rateLimitSeconds,
    isChatbotDisabled,
    isSessionEnded,
    hasUnread,
    send,
    retry,
    startNewConversation,
  }
}
