import { toast } from 'react-toastify'

/**
 * Sao chép kèm toast báo kết quả.
 *
 * navigator.clipboard chỉ tồn tại trong secure context (HTTPS hoặc localhost) và
 * vẫn có thể bị người dùng từ chối quyền — nên luôn có nhánh dự phòng đọc giá trị
 * ra cho khách tự chép tay, thay vì im lặng không làm gì.
 */
export async function copyToClipboard(value: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`Đã sao chép ${label}`)
  } catch {
    toast.info(`${label}: ${value}`)
  }
}
