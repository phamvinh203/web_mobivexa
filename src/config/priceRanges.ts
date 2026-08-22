/**
 * Khoảng giá cho bộ lọc sản phẩm.
 *
 * BE chỉ nhận MỘT cặp minPrice/maxPrice nên đây là chọn-một, không phải nhiều
 * checkbox như trước. Để ở config vì react-refresh không cho file .tsx export
 * thứ không phải component.
 */
export interface PriceRange {
  id: string
  label: string
  min: number
  max: number | null
}

export const PRICE_RANGES: PriceRange[] = [
  { id: 'under-5', label: 'Dưới 5 triệu', min: 0, max: 5_000_000 },
  { id: '5-10', label: '5 - 10 triệu', min: 5_000_000, max: 10_000_000 },
  { id: '10-20', label: '10 - 20 triệu', min: 10_000_000, max: 20_000_000 },
  { id: '20-30', label: '20 - 30 triệu', min: 20_000_000, max: 30_000_000 },
  { id: 'over-30', label: 'Trên 30 triệu', min: 30_000_000, max: null },
]
