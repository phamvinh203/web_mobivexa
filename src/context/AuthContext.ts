import { createContext, useContext } from 'react'
import type { AuthTokens, AuthUser } from '../services/Auth/AuthTypes'

/** Đúng phần LoginResponse mà context cần — bỏ qua `message`. */
export type SignInSession = AuthTokens & { user: AuthUser }

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  /** Lưu phiên sau khi POST /auth/login thành công. remember = false -> sessionStorage. */
  signIn: (session: SignInSession, remember?: boolean) => void
  /** Xoá phiên ngay lập tức; revoke refresh token ở BE chạy nền. */
  signOut: () => void
  /** Vá user của phiên sau khi sửa hồ sơ, để Header đổi theo ngay. */
  updateUser: (patch: Partial<AuthUser>) => void
}

/**
 * Provider nằm ở AuthProvider.tsx. Tách đôi vì react-refresh yêu cầu file .tsx
 * chỉ được export component — để lẫn context object và hook vào đó thì Vite bỏ
 * qua Fast Refresh cho cả file.
 */
export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
