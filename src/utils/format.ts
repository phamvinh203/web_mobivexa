/**
 * Nhận `number | string`: giá từ BE là Prisma Decimal nên về dưới dạng chuỗi
 * (xem type Money trong ProductTypes), còn tiền tính ở FE thì là số.
 */
export function formatVND(amount: number | string): string {
  return `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`
}

/** Phí ship 0đ hiện "Miễn phí" thay vì "0₫". */
export function formatShippingFee(fee: number | string): string {
  return Number(fee) === 0 ? 'Miễn phí' : formatVND(fee)
}

/** Ghép địa chỉ giao hàng một dòng: "số nhà, phường, quận, tỉnh". */
export function formatAddress(parts: { streetDetail: string; ward: string; district: string; province: string }): string {
  return [parts.streetDetail, parts.ward, parts.district, parts.province].join(', ')
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
