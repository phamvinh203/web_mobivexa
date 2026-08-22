/**
 * User API — map 1-1 với be_mobivexa/src/routes/user.route.ts
 *
 *   getProfile         GET    /users/me                          200
 *   updateProfile      PUT    /users/me                          200
 *   changePassword     PUT    /users/me/password                 200
 *   uploadAvatar       POST   /users/me/avatar                   200   10 lần/giờ
 *   getAddresses       GET    /users/me/addresses                200
 *   createAddress      POST   /users/me/addresses                201
 *   updateAddress      PUT    /users/me/addresses/:id            200
 *   deleteAddress      DELETE /users/me/addresses/:id            200
 *   setDefaultAddress  PATCH  /users/me/addresses/:id/default    200
 *
 * Router bên BE có `router.use(authenticate)` nên tất cả đều cần đăng nhập.
 * Gặp 401 thì interceptor tự refresh; refresh hỏng thì AuthProvider đá về /login.
 *
 * Mỗi hàm nhận đúng MỘT tham số để cắm thẳng vào TanStack Query:
 *   const { mutateAsync } = useMutation({ mutationFn: updateProfile })
 */
import axiosInstance from '../../config/axiosInstance'
import type {
  GetProfileResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
  ChangePasswordPayload,
  ChangePasswordResponse,
  UploadAvatarResponse,
  GetAddressesResponse,
  AddressPayload,
  AddressResponse,
  UpdateAddressPayload,
  DeleteAddressResponse,
  SetDefaultAddressResponse,
} from './UserTypes'

/** Query key dùng chung để mutation invalidate đúng chỗ. */
export const userKeys = {
  profile: ['user', 'profile'] as const,
  addresses: ['user', 'addresses'] as const,
}

// ─── Hồ sơ ────────────────────────────────────────────────────────────────────

/**
 * Lấy hồ sơ mới nhất từ BE. Lưu ý user trả về KHÔNG có avatarPublicId
 * (USER_PUBLIC_SELECT bỏ field này), khác với user lúc login.
 */
export async function getProfile(): Promise<GetProfileResponse> {
  const { data } = await axiosInstance.get<GetProfileResponse>('/users/me')
  return data
}

/**
 * Cập nhật họ tên và/hoặc số điện thoại. Phải gửi ít nhất một trường,
 * không thì BE trả 400. Số điện thoại trùng của người khác → 409.
 */
export async function updateProfile(payload: UpdateProfilePayload): Promise<UpdateProfileResponse> {
  const { data } = await axiosInstance.put<UpdateProfileResponse>('/users/me', payload)
  return data
}

/**
 * Đổi mật khẩu. BE KHÔNG revoke refresh token cũ nên phiên hiện tại vẫn dùng
 * được, không cần bắt đăng nhập lại (khác reset-password).
 * 400 nếu mật khẩu hiện tại sai hoặc mật khẩu mới trùng mật khẩu cũ.
 */
export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<ChangePasswordResponse> {
  const { data } = await axiosInstance.put<ChangePasswordResponse>('/users/me/password', payload)
  return data
}

/**
 * Đổi ảnh đại diện. Kiểm tra file bằng validateImageFile() của utils/imageUpload
 * TRƯỚC khi gọi — cùng bộ luật với multer bên BE, chặn sớm đỡ tốn một vòng mạng
 * và đỡ ăn quota 10 lần/giờ.
 *
 * Không tự đặt Content-Type: axios thấy FormData sẽ tự sinh boundary cho
 * multipart, đặt tay là hỏng.
 */
export async function uploadAvatar(file: File): Promise<UploadAvatarResponse> {
  const formData = new FormData()
  formData.append('avatar', file)

  const { data } = await axiosInstance.post<UploadAvatarResponse>('/users/me/avatar', formData)
  return data
}

// ─── Địa chỉ ──────────────────────────────────────────────────────────────────

/** BE trả sẵn thứ tự: mặc định lên đầu, rồi mới nhất trước. */
export async function getAddresses(): Promise<GetAddressesResponse> {
  const { data } = await axiosInstance.get<GetAddressesResponse>('/users/me/addresses')
  return data
}

/** Địa chỉ đầu tiên của user luôn thành mặc định, bất kể isDefault gửi lên. */
export async function createAddress(payload: AddressPayload): Promise<AddressResponse> {
  const { data } = await axiosInstance.post<AddressResponse>('/users/me/addresses', payload)
  return data
}

/**
 * Sửa địa chỉ. Phải gửi ĐỦ 6 trường vì validateAddress chạy cả ở route PUT.
 * 404 nếu địa chỉ không tồn tại hoặc không thuộc về mình.
 */
export async function updateAddress({
  id,
  ...body
}: UpdateAddressPayload): Promise<AddressResponse> {
  const { data } = await axiosInstance.put<AddressResponse>(`/users/me/addresses/${id}`, body)
  return data
}

/**
 * Xoá địa chỉ. Nếu xoá đúng cái đang mặc định, BE tự nâng địa chỉ mới nhất còn
 * lại lên làm mặc định — gọi lại getAddresses() thay vì tự sửa danh sách ở FE.
 */
export async function deleteAddress(addressId: string): Promise<DeleteAddressResponse> {
  const { data } = await axiosInstance.delete<DeleteAddressResponse>(
    `/users/me/addresses/${addressId}`,
  )
  return data
}

/** Response chỉ có message, không kèm địa chỉ — muốn danh sách mới thì load lại. */
export async function setDefaultAddress(addressId: string): Promise<SetDefaultAddressResponse> {
  const { data } = await axiosInstance.patch<SetDefaultAddressResponse>(
    `/users/me/addresses/${addressId}/default`,
  )
  return data
}
