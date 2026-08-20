/**
 * Types cho 6 endpoint trong be_mobivexa/src/routes/auth.route.ts
 *
 * Shape lấy từ auth.controller.ts + auth.service.ts. Lưu ý helper sendSuccess()
 * của BE trả JSON PHẲNG (res.json(data)), không bọc trong { success, data }
 * — nên không cần lớp ApiResponse<T> nào ở FE.
 */

// ─── Dùng chung ───────────────────────────────────────────────────────────────

/** Enum UserRole trong prisma/schema.prisma. Đăng ký mới luôn nhận CUSTOMER. */
export type UserRole = 'CUSTOMER' | 'ADMIN' | 'STAFF'

/** BE luôn kèm message tiếng Việt, đẩy thẳng vào toast được. */
export interface MessageResponse {
  message: string
}

/**
 * Cặp token BE cấp. refreshTokenService() rotate token: bản cũ bị revoke ngay
 * trong transaction, nên phải ghi đè CẢ HAI vào storage, không giữ lại token cũ.
 */
export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

/** = model User trừ passwordHash / resetPasswordToken / resetPasswordExpires. */
export interface AuthUser {
  id: string
  email: string
  phone: string | null
  fullName: string
  avatarUrl: string | null
  avatarPublicId: string | null
  role: UserRole
  isActive: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

// ─── POST /auth/register → 201 ────────────────────────────────────────────────

export interface RegisterPayload {
  /** validateRegister: phải khớp regex email */
  email: string
  /** validateRegister: trim ≥ 2 ký tự */
  fullName: string
  /** validateRegister: ≥ 8 ký tự */
  password: string
}

/** registerService chỉ select 5 field — KHÔNG phải AuthUser đầy đủ. */
export type RegisteredUser = Pick<AuthUser, 'id' | 'email' | 'fullName' | 'role' | 'createdAt'>

/** Không có token trong response: đăng ký xong vẫn phải gọi login(). */
export interface RegisterResponse extends MessageResponse {
  user: RegisteredUser
}

// ─── POST /auth/login → 200 ───────────────────────────────────────────────────

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse extends MessageResponse, AuthTokens {
  user: AuthUser
}

// ─── POST /auth/refresh → 200 ─────────────────────────────────────────────────

export interface RefreshPayload {
  refreshToken: string
}

/** Response chỉ có 2 token, KHÔNG có message. */
export type RefreshResponse = AuthTokens

// ─── POST /auth/forgot-password → 200 ─────────────────────────────────────────

export interface ForgotPasswordPayload {
  email: string
}

/** Luôn 200 kể cả email không tồn tại — BE cố tình không tiết lộ. */
export type ForgotPasswordResponse = MessageResponse

// ─── POST /auth/reset-password → 200 ──────────────────────────────────────────

/**
 * BE KHÔNG có endpoint verify OTP riêng. OTP 6 số gửi qua mail, hạn 15 phút,
 * và chỉ được kiểm tra ở đúng bước này cùng lúc với mật khẩu mới.
 */
export interface ResetPasswordPayload {
  /** validateResetPassword: đúng 6 chữ số */
  otp: string
  /** validateResetPassword: ≥ 8 ký tự */
  newPassword: string
}

export type ResetPasswordResponse = MessageResponse

// ─── POST /auth/logout → 200 ──────────────────────────────────────────────────

export interface LogoutPayload {
  refreshToken: string
}

export type LogoutResponse = MessageResponse
