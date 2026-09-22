import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { getMessages, sendMessage } from '../services/Chat/ChatService'
import type { ChatProductCard, ChatRole } from '../services/Chat/ChatTypes'
import { clearChatSession, readChatSession, writeChatSession } from '../services/Chat/chatStorage'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/apiError'

/**
 * Một bong bóng trong khung chat. Gộp cả tin khôi phục từ BE, tin vừa gõ và
 * thông báo lỗi vào MỘT kiểu: khung chat chỉ có một danh sách để render, không
 * phải ghép ba nguồn theo thứ tự thời gian.
 */
export interface ChatEntry {
  id: string
  role: ChatRole
  content: string
  /** Chỉ tin của bot và chỉ ở lượt vừa nhận — lịch sử cũ không có (xem ChatTypes). */
  products?: ChatProductCard[]
  /** Bot không trả lời được (429/503/mất mạng). Hiện khác và cho bấm gửi lại. */
  isError?: boolean
}

/**
 * id cục bộ cho bong bóng. Không dùng id của BE vì tin lạc quan (vừa gõ xong)
 * chưa có id nào cả, mà React thì cần key ngay lúc đó.
 */
let entryCounter = 0
function nextEntryId(): string {
  entryCounter += 1
  return `entry-${entryCounter}`
}

const NETWORK_ERROR =
  'Không gửi được tin nhắn. Bạn kiểm tra kết nối mạng rồi thử lại giúp mình nhé.'

export interface UseChatResult {
  isOpen: boolean
  open: () => void
  close: () => void
  entries: ChatEntry[]
  /** Đang tải lịch sử của phiên cũ, chỉ xảy ra ở lần mở khung đầu tiên. */
  isRestoring: boolean
  isSending: boolean
  send: (message: string) => void
  /** Gửi lại đúng câu vừa hỏng, không bắt khách gõ lại. */
  retry: () => void
  startNewConversation: () => void
}

/**
 * Toàn bộ trạng thái của khung chat. Gọi ĐÚNG MỘT LẦN ở ChatWidget — widget
 * mount ở App nên nó sống xuyên mọi lần đổi trang, hội thoại không bị reset.
 *
 * Danh sách tin nhắn cố tình nằm ở useState chứ không phải cache của TanStack:
 * đây là dòng chảy chỉ-thêm-vào của phiên đang mở, không phải tài nguyên đọc đi
 * đọc lại. Để trong cache thì mỗi lần refetch (focus lại tab) sẽ trả về bản
 * KHÔNG có card sản phẩm và ghi đè lên bản đang hiện.
 */
export function useChat(): UseChatResult {
  const { user } = useAuth()
  const ownerId = user?.id ?? null

  const [isOpen, setIsOpen] = useState(false)
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [sessionId, setSessionId] = useState<string | null>(() => readChatSession(ownerId))
  const [isRestoring, setIsRestoring] = useState(false)

  /** Đã thử khôi phục lịch sử chưa — mở/đóng khung nhiều lần vẫn chỉ gọi một GET. */
  const restoredRef = useRef(false)
  /** Câu hỏi gần nhất đã gửi, để nút "Gửi lại" không cần khách gõ lại. */
  const lastSentRef = useRef<string | null>(null)

  const startNewConversation = useCallback(() => {
    clearChatSession()
    setSessionId(null)
    setEntries([])
    lastSentRef.current = null
    // Phiên mới thì không còn gì ở BE để tải về nữa.
    restoredRef.current = true
  }, [])

  /**
   * Đăng xuất hoặc đổi tài khoản thì xoá sạch khung chat: máy dùng chung mà vẫn
   * thấy hội thoại của người trước là rò rỉ lịch sử mua sắm.
   *
   * Khách vãng lai ĐĂNG NHẬP giữa chừng thì giữ nguyên — BE sẽ gắn phiên đó vào
   * tài khoản ở lượt gửi kế tiếp (chat.service.ts), nên mạch hội thoại liền lạc.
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
   * Nạp lại hội thoại của phiên cũ. Chỉ chạy khi khung được mở lần đầu chứ
   * không phải lúc app khởi động: đa số khách không bao giờ mở chat, đừng bắt
   * họ trả tiền một request cho tính năng không dùng.
   */
  const restore = useCallback(async () => {
    if (restoredRef.current) return

    /**
     * Chưa có phiên nào thì không có gì ở BE để tải — và vẫn phải đánh dấu đã
     * xong. Phiên sinh ra SAU lần mở này là do chính màn hình này tạo, bản trong
     * state mới là bản đầy đủ (có cả card sản phẩm); đóng rồi mở lại mà tải đè
     * lịch sử text-only lên là tự tay xoá mất những card vừa hiện.
     */
    if (!sessionId) {
      restoredRef.current = true
      return
    }

    setIsRestoring(true)

    try {
      const data = await getMessages(sessionId)
      setEntries(
        data.messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
        })),
      )
      restoredRef.current = true
    } catch (err) {
      if (getApiErrorStatus(err) === 404) {
        // Phiên đã bị xoá hoặc là của tài khoản khác — quên id, lượt gửi sau sẽ
        // tự mở phiên mới. Không báo lỗi cho khách: với họ chat vẫn chạy.
        startNewConversation()
      }
      // Lỗi mạng thì KHÔNG đánh dấu đã khôi phục: mở lại khung là thử lần nữa.
    } finally {
      setIsRestoring(false)
    }
  }, [sessionId, startNewConversation])

  const open = useCallback(() => {
    setIsOpen(true)
    void restore()
  }, [restore])

  const close = useCallback(() => setIsOpen(false), [])

  const mutation = useMutation({
    // sessionId rỗng ở lượt đầu là CỐ Ý: BE tự tạo phiên và trả id về, đỡ một
    // request POST /chat/sessions cùng một suất trong hạn mức 15 lượt/phút.
    mutationFn: (message: string) => sendMessage({ sessionId: sessionId ?? undefined, message }),

    onSuccess: (data) => {
      setSessionId(data.sessionId)
      // Ghi mỗi lần thành công chứ không chỉ lần đầu: khách đăng nhập giữa
      // chừng thì đây là lúc phiên đổi chủ từ null sang tài khoản của họ.
      writeChatSession(data.sessionId, ownerId)

      setEntries((current) => [
        ...current,
        { id: nextEntryId(), role: 'MODEL', content: data.reply, products: data.products },
      ])
    },

    onError: (err) => {
      // Toast là sai chỗ: khung chat đang mở ngay trước mặt, lỗi phải nằm đúng
      // trong mạch hội thoại kèm nút gửi lại. 429 và 503 đều có message tiếng
      // Việt sẵn sàng để hiện.
      setEntries((current) => [
        ...current,
        {
          id: nextEntryId(),
          role: 'MODEL',
          content: getApiErrorMessage(err, NETWORK_ERROR),
          isError: true,
        },
      ])
    },
  })

  const send = useCallback(
    (raw: string) => {
      const message = raw.trim()
      // Chặn gửi khi đang chờ trả lời: lượt đầu chưa có sessionId, hai request
      // song song sẽ tạo hai phiên rời nhau và mất sạch ngữ cảnh.
      if (message === '' || mutation.isPending) return

      lastSentRef.current = message
      setEntries((current) => [
        // Dọn bong bóng lỗi cũ: khách đã hỏi tiếp thì lời than "thử lại sau"
        // không còn nghĩa gì.
        ...current.filter((entry) => !entry.isError),
        { id: nextEntryId(), role: 'USER', content: message },
      ])
      mutation.mutate(message)
    },
    [mutation],
  )

  const retry = useCallback(() => {
    const message = lastSentRef.current
    if (!message || mutation.isPending) return

    // Câu hỏi của khách vẫn còn trong danh sách, chỉ bỏ bong bóng lỗi rồi gửi
    // lại — không thêm bản sao câu hỏi.
    setEntries((current) => current.filter((entry) => !entry.isError))
    mutation.mutate(message)
  }, [mutation])

  return {
    isOpen,
    open,
    close,
    entries,
    isRestoring,
    isSending: mutation.isPending,
    send,
    retry,
    startNewConversation,
  }
}
