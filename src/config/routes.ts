/** Đường dẫn do router khai và nhiều nơi trỏ tới — đổi route chỉ phải sửa ở đây. */
export const PRODUCT_LIST_PATH = '/san-pham'

export const productPath = (slug: string): string => `${PRODUCT_LIST_PATH}/${slug}`

export const categoryPath = (slug: string): string => `/danh-muc/${slug}`
