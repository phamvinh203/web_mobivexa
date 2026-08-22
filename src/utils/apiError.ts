import axios from 'axios'
import { toast } from 'react-toastify'

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const message = (err.response?.data as { message?: string } | undefined)?.message
    if (message) return message
  }
  return fallback
}

/** Hiện toast lỗi lấy từ response của BE, không có message thì dùng fallback. */
export function toastApiError(err: unknown, fallback: string): void {
  toast.error(getApiErrorMessage(err, fallback))
}

/** Status HTTP của lỗi, undefined nếu lỗi mạng hoặc không phải lỗi axios. */
export function getApiErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined
}
