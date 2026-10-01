/**
 * Support API — live chat "Kết nối nhân viên" (module song song với chatbot SSE).
 *
 * Khác luồng chatbot (fetch thủ công để đọc stream): các call này là JSON thuần
 * nên đi qua axiosInstance để được interceptor gắn Authorization tự động — user
 * đã đăng nhập thì BE khớp ticket.userId, guest thì tự gắn header x-ticket-code
 * (accessCode lưu localStorage lúc tạo ticket) cho từng request bên dưới.
 */
import axios from 'axios'
import axiosInstance from '../config/axiosInstance'

export const SUPPORT_ACCESS_HEADER = 'x-ticket-code'

export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED'
export type SupportSender = 'CUSTOMER' | 'STAFF' | 'SYSTEM'

export interface SupportMessageDto {
  id: string
  sender: SupportSender
  senderName: string
  content: string
  createdAt: string
}

export interface SupportTicketDto {
  id: string
  status: SupportTicketStatus
  customerName: string
  claimedByName: string | null
  closedAt: string | null
  createdAt: string
  updatedAt: string
  messages: SupportMessageDto[]
}

export interface CreatedSupportTicketDto extends SupportTicketDto {
  /** Chỉ BE trả ĐÚNG MỘT lần lúc tạo — FE giữ trong localStorage để sống qua reload. */
  accessCode: string
}

export async function createSupportTicket(body: { customerName?: string; message: string }): Promise<CreatedSupportTicketDto> {
  const { data } = await axiosInstance.post<CreatedSupportTicketDto>('/support-tickets', body)
  return data
}

export async function getSupportTicket(id: string, accessCode: string): Promise<SupportTicketDto> {
  const { data } = await axiosInstance.get<SupportTicketDto>(`/support-tickets/${id}`, {
    headers: { [SUPPORT_ACCESS_HEADER]: accessCode },
  })
  return data
}

export async function sendSupportTicketMessage(id: string, accessCode: string, content: string): Promise<SupportTicketDto> {
  const { data } = await axiosInstance.post<SupportTicketDto>(`/support-tickets/${id}/messages`, { content }, {
    headers: { [SUPPORT_ACCESS_HEADER]: accessCode },
  })
  return data
}

/** Lấy message lỗi thân thiện từ response BE (400/409/429 đều trả { message }). */
export function extractSupportErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    if (message) return message
  }
  return fallback
}
