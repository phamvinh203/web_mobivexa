/**
 * Nhận `number | string`: giá từ BE là Prisma Decimal nên về dưới dạng chuỗi
 * (xem type Money trong ProductTypes), còn tiền tính ở FE thì là số.
 */
export function formatVND(amount: number | string): string {
  return `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
