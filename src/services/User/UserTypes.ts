/**
 * Types cho 9 endpoint trong be_mobivexa/src/routes/user.route.ts
 *
 * Toàn bộ router có `router.use(authenticate)` — mọi request đều cần access
 * token, axiosInstance đã tự gắn header.
 *
 * MessageResponse và AuthUser dùng lại từ AuthTypes thay vì khai lại: AuthUser
 * là user của phiên đăng nhập, còn UserProfile ở đây chỉ là bản hẹp hơn của nó.
 */
import type { AuthUser, MessageResponse } from '../Auth/AuthTypes'

// ─── GET /users/me → 200 ──────────────────────────────────────────────────────

/**
 * USER_PUBLIC_SELECT của BE KHÔNG select avatarPublicId — khác với user trả về
 * lúc login. Đừng gán thẳng kết quả getMe() vào AuthUser trong storage, sẽ mất
 * field đó; giữ nguyên avatarPublicId cũ hoặc lấy từ uploadAvatar().
 */
export type UserProfile = Omit<AuthUser, 'avatarPublicId'>

export interface GetProfileResponse {
  user: UserProfile
}

// ─── PUT /users/me → 200 ──────────────────────────────────────────────────────

/**
 * validateUpdateProfile: phải có ÍT NHẤT MỘT trường, không thì 400
 * "Vui lòng cung cấp ít nhất một trường cần cập nhật".
 * phone trùng của người khác → 409.
 */
export interface UpdateProfilePayload {
  /** trim ≥ 2 ký tự */
  fullName?: string
  /**
   * regex ^(0|\+84)[0-9]{8,10}$.
   * KHÔNG gửi chuỗi rỗng để xoá: validator chạy `phone !== undefined &&
   * !PHONE_RE.test(phone)` nên '' rớt regex và ăn 400. Muốn bỏ trống thì bỏ hẳn
   * field ra khỏi payload — endpoint này không có cách xoá số điện thoại.
   */
  phone?: string
}

export interface UpdateProfileResponse extends MessageResponse {
  user: UserProfile
}

// ─── PUT /users/me/password → 200 ─────────────────────────────────────────────

/**
 * validateChangePassword: newPassword ≥ 8 ký tự và phải KHÁC currentPassword.
 * currentPassword sai → 400 "Mật khẩu hiện tại không đúng".
 * Tài khoản đăng nhập bằng OAuth (không có passwordHash) → 400.
 */
export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

export type ChangePasswordResponse = MessageResponse

// ─── POST /users/me/avatar → 200 ──────────────────────────────────────────────

/**
 * Gửi multipart/form-data, field tên `avatar`. Giới hạn của multer trùng đúng
 * với utils/imageUpload.ts phía FE: JPG/PNG/WebP, tối đa 5MB.
 * Rate limit riêng: 10 lần / giờ / IP, vượt thì 429.
 *
 * Cloudinary dùng public_id cố định `user_<id>` + overwrite nên ảnh mới đè lên
 * ảnh cũ: avatarPublicId không đổi giữa các lần upload, nhưng avatarUrl có đổi.
 */
export interface UploadAvatarResponse extends MessageResponse {
  avatarUrl: string
  avatarPublicId: string
}

// ─── Địa chỉ ──────────────────────────────────────────────────────────────────

export interface Address {
  id: string
  userId: string
  fullName: string
  phone: string
  province: string
  district: string
  ward: string
  streetDetail: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

/**
 * validateAddress chạy cho CẢ create lẫn update và bắt buộc đủ 6 trường —
 * type UpdateAddressBody của BE tuy là Partial<AddressBody> nhưng validator mới
 * là hợp đồng thật, nên PUT vẫn phải gửi đủ.
 */
export interface AddressPayload {
  /** trim ≥ 2 ký tự */
  fullName: string
  /** regex ^(0|\+84)[0-9]{8,10}$ */
  phone: string
  province: string
  district: string
  ward: string
  streetDetail: string
  /** Địa chỉ ĐẦU TIÊN của user luôn được BE tự đặt mặc định, bỏ qua cờ này. */
  isDefault?: boolean
}

export interface UpdateAddressPayload extends AddressPayload {
  id: string
}

// ─── GET /users/me/addresses → 200 ────────────────────────────────────────────

/** BE sắp sẵn: mặc định lên đầu, sau đó mới nhất trước. */
export interface GetAddressesResponse {
  addresses: Address[]
}

// ─── POST /users/me/addresses → 201 · PUT /users/me/addresses/:id → 200 ───────

export interface AddressResponse extends MessageResponse {
  address: Address
}

// ─── DELETE /users/me/addresses/:id → 200 ─────────────────────────────────────

/**
 * Xoá địa chỉ đang mặc định thì BE tự nâng địa chỉ mới nhất còn lại lên mặc
 * định — phải load lại danh sách chứ đừng tự suy ở FE.
 */
export type DeleteAddressResponse = MessageResponse

// ─── PATCH /users/me/addresses/:id/default → 200 ──────────────────────────────

export type SetDefaultAddressResponse = MessageResponse
