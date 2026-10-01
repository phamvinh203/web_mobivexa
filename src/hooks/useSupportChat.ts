import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import {
  createSupportTicket,
  extractSupportErrorMessage,
  getSupportTicket,
  sendSupportTicketMessage,
  type SupportTicketDto,
} from '../services/support.api'

/**
 * Live chat "Kết nối nhân viên" — state kéo dài cả khi khung widget đóng, nên
 * hook này nằm ở ChatWidget (mount một lần ở App) chứ không phải ChatPanel
 * (unmount theo Grow). Mô hình tương tự useChat: phiên lưu localStorage sống
 * qua reload, polling là kênh realtime.
 *
 * Realtime bằng POLLING (đề xuất #2 chốt 01/10: không websocket ở v1):
 *  - khung hỗ trợ đang mở  → 5s/lượt, khách thấy staff trả lời gần như tức thời
 *  - khung đóng, tab đang nhìn → 15s/lượt, chỉ để đếm tin mới bậc chấm badge
 *  - tab ẩn (document.hidden) → không gọi: demo không cần đốt request nền
 */
const STORAGE_KEY = 'mobivexa_support_ticket'
const POLL_OPEN_MS = 5000
const POLL_CLOSED_MS = 15000

/** accessCode là "chìa khoá" của guest — lưu kèm ownerId để đổi tài khoản thì phiên không rò rỉ. */
interface StoredSupportTicket {
  id: string
  accessCode: string
  ownerId: string | null
}

function readStored(): StoredSupportTicket | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredSupportTicket
    return parsed.id && parsed.accessCode ? parsed : null
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

function writeStored(stored: StoredSupportTicket): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
}

export interface SupportChatController {
  /** Phiên hiện tại (null = chưa có/đang khôi phục thất bại tạm thời/đã bấm tạo mới). */
  ticket: SupportTicketDto | null
  /** Đang tải lại phiên từ storage — UI hiện spinner thay vì form tạo mới (tránh tạo trùng ăn 409). */
  isRestoring: boolean
  /** Chấm chưa đọc: staff nhắn khi khung hỗ trợ đang đóng. */
  hasUnread: boolean
  isCreating: boolean
  isSending: boolean
  /** Lỗi gần nhất của create/send — banner trong dialog, biến mất ở lượt tiếp theo thành công. */
  error: string | null
  create: (name: string, message: string) => Promise<boolean>
  send: (content: string) => Promise<boolean>
  /** Xoá phiên khỏi máy khách (chỉ sau khi BE đã CLOSED — BE mới có quyền đóng thật). */
  startNew: () => void
  /** Mở khung hỗ trợ → khấu trừ chấm chưa đọc (gọi từ handler, không qua effect). */
  markStaffSeen: () => void
}

export function useSupportChat(staffOpen: boolean): SupportChatController {
  const { user } = useAuth()
  const ownerId = user?.id ?? null
  const [stored, setStored] = useState<StoredSupportTicket | null>(readStored)
  const [ticket, setTicket] = useState<SupportTicketDto | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasUnread, setHasUnread] = useState(false)
  // Ref chứ không phải state: so với messages.length trong callback poll, không cần re-render.
  const seenCountRef = useRef(0)
  // Guard chống click kép: click thứ hai trước khi state kịp commit sẽ lọt qua `disabled`.
  const creatingRef = useRef(false)
  const sendingRef = useRef(false)

  // Đăng nhập/đăng xuất giữa chừng: phiên gắn với người cũ phải biến mất khỏi máy
  // (giống useChat — dùng chung máy không được thấy hội thoại của người trước).
  // `ownerId` từ useAuth là GIÁ TRỊ REACTIVE — effect chạy lại đúng lúc login/logout.
  const previousOwnerRef = useRef(ownerId)
  useEffect(() => {
    const previous = previousOwnerRef.current
    if (previous === ownerId) return

    previousOwnerRef.current = ownerId
    // Khách guest đăng nhập giữa chừng thì giữ nguyên phiên — rất có thể chủ phiên
    // chính là người vừa đăng nhập (BE vẫn khớp accessCode; user có JWT khớp userId).
    if (previous === null) return

    localStorage.removeItem(STORAGE_KEY)
    setStored(null)
    setTicket(null)
    setHasUnread(false)
  }, [ownerId])

  // Bootstrap + polling: 1 effect cho cả hai — lần tick đầu là bootstrap. Effect
  // chạy lại khi staffOpen đổi (đổi tần số poll) hoặc stored đổi (tạo/dọn phiên).
  useEffect(() => {
    if (!stored) return
    let cancelled = false

    const tick = async () => {
      if (document.hidden) return // tab ẩn: không đốt request
      try {
        const data = await getSupportTicket(stored.id, stored.accessCode)
        if (cancelled) return
        setTicket(data)
        setError(null)
        // Có tin staff/system mới mà khung hỗ trợ đang đóng → chấm badge.
        // staffOpen đọc từ closure (effect re-run khi mở/đóng) nên luôn tươi.
        if (data.messages.length > seenCountRef.current) {
          seenCountRef.current = data.messages.length
          if (!staffOpen) setHasUnread(true)
        }
      } catch (err) {
        // Chỉ dọn phiên khi BE trả 404/403 — phiên thật sự hết hạn/không còn quyền.
        // Lỗi TẠM THỜI (BE đang restart, network chập chờn, 5xx) phải giữ nguyên:
        // xoá nhầm là khách mất trắng hội thoại đang dở dù chỉ mất kết nối vài giây —
        // tick kế tiếp hoặc reload sẽ tự khôi phục.
        const status = axios.isAxiosError(err) ? err.response?.status : undefined
        if (!cancelled && (status === 404 || status === 403)) {
          localStorage.removeItem(STORAGE_KEY)
          setStored(null)
          setTicket(null)
        }
      }
    }

    tick()
    const timer = window.setInterval(tick, staffOpen ? POLL_OPEN_MS : POLL_CLOSED_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [stored, staffOpen])

  const markStaffSeen = useCallback(() => {
    setHasUnread(false)
  }, [])

  const create = useCallback(
    async (name: string, message: string) => {
      if (creatingRef.current) return false
      creatingRef.current = true
      setIsCreating(true)
      setError(null)
      try {
        const data = await createSupportTicket(user ? { message } : { customerName: name, message })
        const next: StoredSupportTicket = { id: data.id, accessCode: data.accessCode, ownerId: user?.id ?? null }
        writeStored(next)
        setStored(next)
        setTicket(data)
        seenCountRef.current = data.messages.length
        return true
      } catch (err) {
        setError(extractSupportErrorMessage(err, 'Không tạo được yêu cầu, vui lòng thử lại'))
        return false
      } finally {
        creatingRef.current = false
        setIsCreating(false)
      }
    },
    [user],
  )

  const send = useCallback(
    async (content: string) => {
      if (!stored || sendingRef.current) return false
      sendingRef.current = true
      setIsSending(true)
      setError(null)
      try {
        const data = await sendSupportTicketMessage(stored.id, stored.accessCode, content)
        setTicket(data)
        seenCountRef.current = data.messages.length
        return true
      } catch (err) {
        setError(extractSupportErrorMessage(err, 'Không gửi được tin nhắn, vui lòng thử lại'))
        return false
      } finally {
        sendingRef.current = false
        setIsSending(false)
      }
    },
    [stored],
  )

  const startNew = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setStored(null)
    setTicket(null)
    setHasUnread(false)
    setError(null)
    seenCountRef.current = 0
  }, [])

  return {
    ticket,
    isRestoring: stored !== null && ticket === null,
    hasUnread,
    isCreating,
    isSending,
    error,
    create,
    send,
    startNew,
    markStaffSeen,
  }
}
