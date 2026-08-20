import type { AuthTokens, AuthUser } from '../services/Auth/AuthTypes'

const ACCESS_TOKEN_KEY = 'mobivexa_access_token'
const REFRESH_TOKEN_KEY = 'mobivexa_refresh_token'
// AuthProvider lọc sự kiện 'storage' theo key này nên phải export
export const USER_KEY = 'mobivexa_user'

/**
 * Ô "Ghi nhớ đăng nhập" ở LoginPage quyết định phiên nằm ở kho nào:
 *   - localStorage   : sống qua lần đóng trình duyệt
 *   - sessionStorage : mất khi đóng tab
 *
 * Các hàm đọc luôn tra localStorage trước rồi mới tới sessionStorage, nên phần
 * còn lại của app (axiosInstance, page...) không cần biết phiên đang ở đâu.
 */
function readItem(key: string): string | null {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key)
}

/** Kho đang giữ phiên hiện tại — dùng khi ghi đè token lúc refresh. */
function currentStorage(): Storage {
  return localStorage.getItem(ACCESS_TOKEN_KEY) !== null ? localStorage : sessionStorage
}

export function getAccessToken(): string | null {
  return readItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return readItem(REFRESH_TOKEN_KEY)
}

export function getStoredUser(): AuthUser | null {
  const raw = readItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    // Dữ liệu hỏng (sửa tay, đổi format) — coi như chưa đăng nhập, đừng để app crash
    clearAuthSession()
    return null
  }
}

/**
 * Ghi đè cặp token. Mặc định giữ nguyên kho đang dùng — refresh không được làm
 * đổi lựa chọn "ghi nhớ đăng nhập" của người dùng.
 */
export function setTokens(tokens: AuthTokens, storage: Storage = currentStorage()): void {
  storage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken)
  storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
}

export function setAuthSession(session: AuthTokens & { user: AuthUser }, remember = true): void {
  // Dọn cả 2 kho trước: sót phiên cũ ở kho kia thì readItem sẽ đọc nhầm token hết hạn
  clearAuthSession()

  const storage = remember ? localStorage : sessionStorage
  setTokens(session, storage)
  storage.setItem(USER_KEY, JSON.stringify(session.user))
}

/**
 * Vá một phần user đang lưu, giữ nguyên kho hiện tại. Dùng sau khi sửa hồ sơ —
 * nhận Partial nên không nuốt mất field mà GET /users/me không trả về
 * (avatarPublicId). Trả về user mới, hoặc null nếu chưa đăng nhập.
 */
export function updateStoredUser(patch: Partial<AuthUser>): AuthUser | null {
  const current = getStoredUser()
  if (!current) return null

  const next = { ...current, ...patch }
  currentStorage().setItem(USER_KEY, JSON.stringify(next))
  return next
}

export function clearAuthSession(): void {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(ACCESS_TOKEN_KEY)
    storage.removeItem(REFRESH_TOKEN_KEY)
    storage.removeItem(USER_KEY)
  }
}
