/**
 * Quy đổi shape của BE sang thứ UI cần.
 *
 * Lý do phải có: BE trả giá theo từng phiên bản (Decimal -> CHUỖI), còn card và
 * trang chi tiết chỉ muốn "giá hiển thị" và "giảm bao nhiêu %". Để mỗi component
 * tự bới mảng variants là chỗ nào cũng phải nhớ chuyện chuỗi/số.
 */
import type { ProductImage, ProductVariant } from './ProductTypes'

/**
 * Nêu THỨ CẦN thay vì liệt kê các nguồn cung: mọi hàm dưới đây chỉ đụng tới
 * variants và images. Union bốn shape trước đây bắt mỗi endpoint mới trả sản
 * phẩm phải quay lại sửa file này, dù nó chẳng thêm yêu cầu gì.
 */
interface AnyProduct {
  variants: ProductVariant[]
  images: ProductImage[]
}

/** Phiên bản đang bán. Endpoint chi tiết trả cả phiên bản đã ẩn nên phải tự lọc. */
export function getActiveVariants(product: AnyProduct): ProductVariant[] {
  return product.variants.filter((v) => v.isActive)
}

/** Phiên bản rẻ nhất trong danh sách (ngang giá thì lấy cái đứng trước); null nếu danh sách rỗng. */
export function getCheapestVariant(variants: ProductVariant[]): ProductVariant | null {
  return variants.reduce<ProductVariant | null>(
    (cheapest, v) => (!cheapest || Number(v.salePrice) < Number(cheapest.salePrice) ? v : cheapest),
    null,
  )
}

/**
 * Phiên bản dùng để hiển thị giá: rẻ nhất trong số đang bán.
 * BE đã sắp theo salePrice tăng dần nhưng vẫn tự chọn min — đừng phụ thuộc vào
 * thứ tự của một endpoint khác có thể đổi.
 */
export function getDisplayVariant(product: AnyProduct): ProductVariant | null {
  return getCheapestVariant(getActiveVariants(product))
}

export interface DisplayPrice {
  /** Đã ép về number — an toàn để tính toán. */
  salePrice: number
  originalPrice: number
  /** Làm tròn, 0 nghĩa là không giảm giá. */
  discountPercent: number
}

/**
 * Giá của MỘT phiên bản cụ thể. Tách riêng để trang chi tiết (người dùng tự
 * chọn phiên bản) và card (luôn lấy rẻ nhất) dùng chung đúng một công thức
 * giảm giá — nếu không, hai chỗ sẽ lệch nhau khi công thức đổi.
 */
export function getVariantPrice(variant: ProductVariant): DisplayPrice {
  const salePrice = Number(variant.salePrice)
  const originalPrice = Number(variant.originalPrice)

  return {
    salePrice,
    originalPrice,
    discountPercent:
      originalPrice > salePrice ? Math.round((1 - salePrice / originalPrice) * 100) : 0,
  }
}

export function getDisplayPrice(product: AnyProduct): DisplayPrice | null {
  const variant = getDisplayVariant(product)
  return variant ? getVariantPrice(variant) : null
}

/**
 * Ảnh bìa. Listing chỉ trả đúng ảnh bìa (BE `take: 1`) nên phần tử đầu là đủ;
 * chi tiết trả hết ảnh nên phải tìm đúng cái isCover.
 */
export function getCoverImageUrl(product: AnyProduct): string | null {
  const cover = product.images.find((img) => img.isCover) ?? product.images[0]
  return cover?.url ?? null
}

/**
 * Nhãn phân loại ghép từ các thuộc tính có giá trị ("Đen · 256GB · 8GB").
 * Nhận cả ProductVariant, CartItem.variant lẫn OrderItem — ba shape khác nhau
 * nhưng cùng ba field này, và trước đó chỗ nào cũng tự viết lại dấu phân cách.
 */
export function formatVariantSpecs(source: {
  color?: string | null
  storage?: string | null
  ram?: string | null
}): string {
  return [source.color, source.storage, source.ram].filter(Boolean).join(' · ')
}

/**
 * Ảnh của một phiên bản: ảnh riêng nếu có, không thì ảnh bìa sản phẩm.
 *
 * Phải dùng `||` chứ không phải `??`: BE lưu CHUỖI RỖNG (không phải null) khi
 * phiên bản không có ảnh riêng. Gom vào đây vì cái bẫy này trước đó được chép
 * ở 2 chỗ kèm comment giống hệt, còn chỗ thứ 3 thì đã quên mất nó.
 */
export function getVariantImageUrl(
  variant?: { imageUrl?: string | null; product: { images: { url: string }[] } } | null,
): string | null {
  if (!variant) return null
  return variant.imageUrl || variant.product.images[0]?.url || null
}

/** Tổng tồn kho của các phiên bản đang bán — dùng để hiện "Hết hàng". */
export function getTotalStock(product: AnyProduct): number {
  return getActiveVariants(product).reduce((sum, v) => sum + v.stock, 0)
}

/**
 * Chèn transformation vào URL Cloudinary để lấy bản thu nhỏ.
 *
 * uploadEntityImage bên BE upload ảnh gốc không transform, nên ảnh sản phẩm có
 * thể vài nghìn pixel / vài MB — nhét thẳng vào ô 200px là tải thừa hàng chục
 * lần. Cloudinary tự sinh và cache bản dẫn xuất, không cần đổi gì ở BE.
 *
 * URL lạ (không phải Cloudinary) thì trả nguyên bản.
 */
export function cloudinaryThumb(url: string, width: number): string {
  const marker = '/image/upload/'
  const at = url.indexOf(marker)
  if (at === -1) return url

  const head = url.slice(0, at + marker.length)
  return `${head}f_auto,q_auto,w_${width},c_limit/${url.slice(at + marker.length)}`
}
