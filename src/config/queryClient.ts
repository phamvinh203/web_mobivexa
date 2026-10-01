import { QueryClient } from '@tanstack/react-query'
import { getApiErrorStatus } from '../utils/apiError'

const MAX_RETRIES = 3

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Dữ liệu thay đổi chậm và mọi mutation đều tự invalidate key liên quan.
      // Không đặt staleTime thì mỗi lần focus lại cửa sổ sẽ refetch, và form
      // đang nhập dở có thể bị reset đè lên.
      staleTime: 5 * 60 * 1000,
      // 4xx là câu trả lời hợp lệ của BE (404 không tồn tại, 400 sai tham số, 429
      // bị chặn tốc độ) — thử lại 3 lần chỉ để nhận đúng lỗi đó và treo skeleton
      // ~7s. Chỉ lỗi mạng và 5xx mới đáng thử lại.
      retry: (failureCount, error) => {
        const status = getApiErrorStatus(error)
        const isClientError = status !== undefined && status >= 400 && status < 500
        return !isClientError && failureCount < MAX_RETRIES
      },
    },
  },
})
