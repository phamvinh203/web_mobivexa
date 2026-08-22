/**
 * Giới hạn đánh giá — mirror validator của BE
 * (be_mobivexa/src/validators/review.validator.ts và review.service.ts).
 *
 * Để ở config thay vì nằm rải trong component: khi BE nới giới hạn, người sửa
 * chỉ cần tìm một chỗ. Cùng cách utils/imageUpload.ts đang mirror luật ảnh.
 */

/** review.service.ts: files.slice(0, MAX_PHOTOS) — thừa thì BE lặng lẽ cắt. */
export const MAX_REVIEW_PHOTOS = 5

/** validateContent: 10..2000 ký tự sau khi trim. */
export const MIN_REVIEW_CONTENT = 10
export const MAX_REVIEW_CONTENT = 2000

/**
 * EDIT_WINDOW_MS = 30 ngày. CỐ TÌNH không chặn ở FE: quy tắc theo thời gian
 * lệch đồng hồ máy khách là chặn oan. Cứ để BE trả 400 rồi hiện toast.
 */
