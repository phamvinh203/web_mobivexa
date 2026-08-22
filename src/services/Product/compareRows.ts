/**
 * Dựng các dòng của bảng so sánh từ danh sách sản phẩm chi tiết.
 *
 * Tách khỏi component vì đây là phần dễ sai nhất của tính năng: gộp bộ thông số
 * của N sản phẩm vốn KHÔNG cùng bộ nhãn (admin nhập tay từng dòng specs), rồi
 * quyết định dòng nào là "khác nhau". Ở đây test được bằng dữ liệu thuần.
 */
import type { ProductDetail } from './ProductTypes'
import { getDisplayPrice, getTotalStock } from './productHelpers'
import { formatVND } from '../../utils/format'

/** Ô trống — sản phẩm này không khai thông số đó. */
export const EMPTY_CELL = '—'

export interface CompareRow {
  label: string
  /** Cùng thứ tự với mảng products truyền vào. */
  values: string[]
  /** Có ít nhất hai ô khác nhau. Dùng cho bộ lọc "chỉ hiện điểm khác biệt". */
  differs: boolean
}

/**
 * Các dòng luôn có, kể cả khi sản phẩm chưa khai thông số nào. Đặt trước bảng
 * specs vì đây là thứ khách so đầu tiên.
 */
const BASE_ROWS: { label: string; read: (product: ProductDetail) => string }[] = [
  {
    label: 'Giá',
    read: (product) => {
      const price = getDisplayPrice(product)
      return price ? formatVND(price.salePrice) : EMPTY_CELL
    },
  },
  { label: 'Thương hiệu', read: (product) => product.brand.name },
  { label: 'Danh mục', read: (product) => product.category.name },
  {
    label: 'Tình trạng',
    read: (product) => (getTotalStock(product) > 0 ? 'Còn hàng' : 'Hết hàng'),
  },
  {
    label: 'Phiên bản',
    read: (product) => {
      const count = product.variants.filter((variant) => variant.isActive).length
      return count > 0 ? `${count} phiên bản` : EMPTY_CELL
    },
  },
]

export function buildCompareRows(products: ProductDetail[]): CompareRow[] {
  // Nhãn thông số gộp theo THỨ TỰ XUẤT HIỆN, không sắp xếp lại: admin nhập specs
  // theo trình tự có ý nghĩa (màn hình -> chip -> pin), sắp theo alphabet là phá
  // trình tự đó. Set giữ thứ tự chèn nên chỉ cần lọc trùng.
  // Trừ đi nhãn của BASE_ROWS: admin đặt một dòng specs tên "Giá" là bảng có hai
  // dòng cùng nhãn, mà React key của dòng chính là nhãn đó.
  const baseLabels = new Set(BASE_ROWS.map((row) => row.label))
  const specLabels = [
    ...new Set(products.flatMap((p) => p.specs.map((spec) => spec.label))),
  ].filter((label) => !baseLabels.has(label))

  return [
    ...BASE_ROWS.map((row) => ({ label: row.label, values: products.map(row.read) })),
    ...specLabels.map((label) => ({
      label,
      values: products.map((p) => p.specs.find((spec) => spec.label === label)?.value ?? EMPTY_CELL),
    })),
  ].map((row) => ({ ...row, differs: new Set(row.values).size > 1 }))
}
