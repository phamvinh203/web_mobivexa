export function formatVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`
}

export function formatSoldCount(count: number): string {
  return count > 999 ? `${(count / 1000).toFixed(1)}k` : String(count)
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
